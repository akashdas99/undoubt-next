import { answerStats, type VoteType } from '@workspace/db';
import type { SQL } from 'drizzle-orm';
import { PgDialect } from 'drizzle-orm/pg-core';
import { voteCounterUpdate } from './vote.js';

const dialect = new PgDialect();
const step = (sql: SQL) => dialect.sqlToQuery(sql).params[0];

function counterSteps(previous: VoteType | null, next: VoteType | null) {
  const update = voteCounterUpdate(answerStats, previous, next);
  return { likes: step(update.likes), dislikes: step(update.dislikes) };
}

describe('voteCounterUpdate', () => {
  it('moves a like to a dislike without changing the net count', () => {
    expect(counterSteps('like', 'dislike')).toEqual({ likes: -1, dislikes: 1 });
  });

  it('removes a vote by reversing its count', () => {
    expect(counterSteps('dislike', null)).toEqual({ likes: 0, dislikes: -1 });
  });

  it('is a no-op when the vote is unchanged', () => {
    expect(counterSteps('like', 'like')).toEqual({ likes: 0, dislikes: 0 });
  });
});
