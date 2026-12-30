import type { VoteType } from '@workspace/db';
import type { AnyColumn } from 'drizzle-orm';
import { increment } from './arithmetic.js';

type Vote = VoteType | null;
type VoteCounters = { likes: AnyColumn; dislikes: AnyColumn };

// The SET clause for the stats row when a user's vote changes from `previous` to `next` (null = no vote)
export function voteCounterUpdate(
  counters: VoteCounters,
  previous: Vote,
  next: Vote,
) {
  let likes = 0;
  let dislikes = 0;

  // Take back the old vote
  if (previous === 'like') likes -= 1;
  else if (previous === 'dislike') dislikes -= 1;

  // Count the new vote
  if (next === 'like') likes += 1;
  else if (next === 'dislike') dislikes += 1;

  return {
    likes: increment(counters.likes, likes),
    dislikes: increment(counters.dislikes, dislikes),
  };
}
