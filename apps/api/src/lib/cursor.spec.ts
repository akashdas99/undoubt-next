import { BadRequestException } from '@nestjs/common';
import { questions } from '@workspace/db';
import { PgDialect } from 'drizzle-orm/pg-core';
import {
  afterCursor,
  decodeCursor,
  encodeCursor,
  paginate,
  selectSortValues,
  type SortKey,
} from './cursor.js';

const timestamp = '2024-01-15 12:34:56.123456';
const id = '11111111-1111-4111-8111-111111111111';
const newest: SortKey = {
  column: questions.createdAt,
  type: 'timestamp',
  direction: 'desc',
};

function cursorFor(value: unknown) {
  return Buffer.from(JSON.stringify(value)).toString('base64url');
}

describe('decodeCursor', () => {
  it('round-trips the sort name and exact values', () => {
    const cursor = { sort: 'newest', value: timestamp, id };
    expect(decodeCursor(encodeCursor(cursor), 'newest', 'timestamp')).toEqual(
      cursor,
    );
  });

  it('rejects a cursor issued for a different sort', () => {
    const raw = encodeCursor({ sort: 'oldest', value: timestamp, id });
    expect(() => decodeCursor(raw, 'newest', 'timestamp')).toThrow(
      BadRequestException,
    );
  });

  it('rejects an id that is not a uuid', () => {
    expect(() =>
      decodeCursor(
        cursorFor({ sort: 'newest', value: timestamp, id: 'not-a-uuid' }),
        'newest',
        'timestamp',
      ),
    ).toThrow(BadRequestException);
  });

  it('rejects a timestamp that passed through toISOString', () => {
    expect(() =>
      decodeCursor(
        cursorFor({ sort: 'newest', value: '2024-01-15T12:34:56.123Z', id }),
        'newest',
        'timestamp',
      ),
    ).toThrow(BadRequestException);
  });

  it('rejects an impossible calendar day', () => {
    expect(() =>
      decodeCursor(
        cursorFor({ sort: 'newest', value: '2024-02-31 00:00:00.000000', id }),
        'newest',
        'timestamp',
      ),
    ).toThrow(BadRequestException);
  });

  it('rejects an integer value outside the int4 range', () => {
    expect(() =>
      decodeCursor(
        cursorFor({ sort: 'mostLiked', value: '99999999999', id }),
        'mostLiked',
        'integer',
      ),
    ).toThrow(BadRequestException);
  });

  it('rejects a cursor missing its id', () => {
    expect(() =>
      decodeCursor(
        cursorFor({ sort: 'newest', value: timestamp }),
        'newest',
        'timestamp',
      ),
    ).toThrow(BadRequestException);
  });
});

describe('selectSortValues', () => {
  it('reads timestamps as microsecond text', () => {
    const query = new PgDialect().sqlToQuery(
      selectSortValues(newest, questions.id),
    );

    expect(query.sql).toContain(
      'to_char("questions"."created_at", \'YYYY-MM-DD HH24:MI:SS.US\')',
    );
  });
});

describe('afterCursor', () => {
  it('compares (key, id) as a row against the cursor', () => {
    const query = new PgDialect().sqlToQuery(
      afterCursor(newest, questions.id, { sort: 'newest', value: timestamp, id }),
    );

    expect(query.sql).toBe(
      '("questions"."created_at", "questions"."id") < ($1::timestamp, $2::uuid)',
    );
    expect(query.params).toEqual([timestamp, id]);
  });
});

describe('paginate', () => {
  const row = (n: number) => ({
    n,
    cursorValues: JSON.stringify([`${n}`, id]),
  });

  it('returns no cursor when rows fit in the page', () => {
    const result = paginate([row(1), row(2)], 2, 'newest');
    expect(result.data).toEqual([{ n: 1 }, { n: 2 }]);
    expect(result.pagination.nextCursor).toBeNull();
  });

  it('trims the extra row and encodes a cursor from the last kept row', () => {
    const result = paginate([row(1), row(2), row(3)], 2, 'newest');
    expect(result.data).toEqual([{ n: 1 }, { n: 2 }]);
    expect(result.pagination.nextCursor).toBe(
      encodeCursor({ sort: 'newest', value: '2', id }),
    );
  });
});
