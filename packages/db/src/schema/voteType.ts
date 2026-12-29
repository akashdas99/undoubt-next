import { pgEnum } from "drizzle-orm/pg-core";

export const voteType = pgEnum("vote_type", ["like", "dislike"]);

export type VoteType = (typeof voteType.enumValues)[number];
