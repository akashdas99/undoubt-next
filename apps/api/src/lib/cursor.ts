import { BadRequestException } from '@nestjs/common';
import {
  asc,
  desc,
  gt,
  lt,
  sql,
  type AnyColumn,
  type SQL,
} from 'drizzle-orm';

export type SortValueType = 'timestamp' | 'integer';

export type SortKey = {
  column: AnyColumn | SQL;
  type: SortValueType;
  direction: 'asc' | 'desc';
};

export type PageCursor = { sort: string; value: string; id: string };

const CAST: Record<SortValueType, SQL> = {
  timestamp: sql`timestamp`,
  integer: sql`integer`,
};

const CURSOR_TIMESTAMP =
  /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2}):(\d{2})\.(\d{6})$/;
const CURSOR_INTEGER = /^-?\d{1,10}$/;
const CURSOR_UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isCursorTimestamp(value: string) {
  const match = CURSOR_TIMESTAMP.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  const second = Number(match[6]);
  if (
    year < 1 ||
    month < 1 ||
    month > 12 ||
    hour > 23 ||
    minute > 59 ||
    second > 59
  ) {
    return false;
  }
  const leap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return day >= 1 && day <= days[month - 1];
}

function isValidValue(type: SortValueType, value: string) {
  if (type === 'timestamp') return isCursorTimestamp(value);
  return CURSOR_INTEGER.test(value) && Math.abs(Number(value)) <= 2147483647;
}

// Timestamps as microsecond text: a JS Date keeps only milliseconds and would skip or repeat rows
export function selectSortValues(key: SortKey, id: AnyColumn) {
  const value =
    key.type === 'timestamp'
      ? sql`to_char(${key.column}, 'YYYY-MM-DD HH24:MI:SS.US')`
      : sql`${key.column}::text`;
  return sql<string>`json_build_array(${value}, ${id}::text)::text`;
}

export function encodeCursor(cursor: PageCursor) {
  return Buffer.from(JSON.stringify(cursor)).toString('base64url');
}

export function decodeCursor(
  raw: string,
  sort: string,
  type: SortValueType,
): PageCursor {
  try {
    const { sort: cursorSort, value, id } = JSON.parse(
      Buffer.from(raw, 'base64url').toString('utf8'),
    ) as Record<string, unknown>;
    if (
      cursorSort !== sort ||
      typeof value !== 'string' ||
      typeof id !== 'string' ||
      !isValidValue(type, value) ||
      !CURSOR_UUID.test(id)
    ) {
      throw new Error('shape');
    }
    return { sort, value, id };
  } catch {
    throw new BadRequestException('Invalid cursor');
  }
}

// Comparing (key, id) as one row is a single range scan on the (key, id) index
export function afterCursor(
  key: SortKey,
  id: AnyColumn,
  cursor: PageCursor,
): SQL {
  const rowKey = sql`(${key.column}, ${id})`;
  const cursorKey = sql`(${cursor.value}::${CAST[key.type]}, ${cursor.id}::uuid)`;
  const isAfter = key.direction === 'asc' ? gt : lt;
  return isAfter(rowKey, cursorKey);
}

export function orderBy(key: SortKey, id: AnyColumn) {
  const order = key.direction === 'asc' ? asc : desc;
  return [order(key.column), order(id)];
}

export function paginate<T extends { cursorValues: string }>(
  rows: T[],
  limit: number,
  sort: string,
) {
  const hasNext = rows.length > limit;
  const page = hasNext ? rows.slice(0, limit) : rows;
  const last = page.at(-1);

  let nextCursor: string | null = null;
  if (hasNext && last) {
    const [value, id] = JSON.parse(last.cursorValues) as [string, string];
    nextCursor = encodeCursor({ sort, value, id });
  }

  return {
    data: page.map(({ cursorValues: _cursorValues, ...row }) => row),
    pagination: { nextCursor },
  };
}
