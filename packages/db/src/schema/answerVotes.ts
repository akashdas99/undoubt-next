import { InferSelectModel } from "drizzle-orm";
import { index, pgTable, uuid, unique } from "drizzle-orm/pg-core";
import { primaryId } from "../helpers/id.js";
import { createdAt, updatedAt } from "../helpers/timestamps.js";
import { answers } from "./answers.js";
import { users } from "./users.js";
import { voteType } from "./voteType.js";

export const answerVotes = pgTable(
  "answer_votes",
  {
    id: primaryId(),
    answerId: uuid("answer_id")
      .notNull()
      .references(() => answers.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    vote: voteType("vote").notNull(),
    createdAt,
    updatedAt,
  },
  (table) => ({
    userAnswerUnique: unique().on(table.userId, table.answerId),
    answerIdIdx: index("answer_votes_answer_id_idx").on(table.answerId),
  }),
);

export type AnswerVote = InferSelectModel<typeof answerVotes>;
