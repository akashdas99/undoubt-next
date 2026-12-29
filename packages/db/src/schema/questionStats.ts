import { InferSelectModel } from "drizzle-orm";
import { index, integer, pgTable, uuid } from "drizzle-orm/pg-core";
import { questions } from "./questions.js";

export const questionStats = pgTable(
  "question_stats",
  {
    questionId: uuid("question_id")
      .primaryKey()
      .references(() => questions.id, { onDelete: "cascade" }),
    likes: integer("likes").notNull().default(0),
    dislikes: integer("dislikes").notNull().default(0),
    answersCount: integer("answers_count").notNull().default(0),
  },
  (table) => [
    index("question_stats_likes_question_id_idx").on(
      table.likes,
      table.questionId,
    ),
    index("question_stats_answers_count_question_id_idx").on(
      table.answersCount,
      table.questionId,
    ),
  ],
);

export type QuestionStats = InferSelectModel<typeof questionStats>;