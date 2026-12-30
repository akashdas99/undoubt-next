import { InferSelectModel } from "drizzle-orm";
import { index, pgTable, uuid, unique } from "drizzle-orm/pg-core";
import { primaryId } from "../helpers/id.js";
import { createdAt, updatedAt } from "../helpers/timestamps.js";
import { questions } from "./questions.js";
import { users } from "./users.js";
import { voteType } from "./voteType.js";

export const questionVotes = pgTable(
  "question_votes",
  {
    id: primaryId(),
    questionId: uuid("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    vote: voteType("vote").notNull(),
    createdAt,
    updatedAt,
  },
  (table) => ({
    userQuestionUnique: unique().on(table.userId, table.questionId),
    questionIdIdx: index("question_votes_question_id_idx").on(table.questionId),
  }),
);

export type QuestionVote = InferSelectModel<typeof questionVotes>;