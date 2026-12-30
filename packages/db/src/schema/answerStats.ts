import { InferSelectModel, sql } from "drizzle-orm";
import { integer, pgTable, uuid } from "drizzle-orm/pg-core";
import { answers } from "./answers.js";

export const answerStats = pgTable("answer_stats", {
  answerId: uuid("answer_id")
    .primaryKey()
    .references(() => answers.id, { onDelete: "cascade" }),
  likes: integer("likes").notNull().default(0),
  dislikes: integer("dislikes").notNull().default(0),
  score: integer("score").generatedAlwaysAs(sql`likes - dislikes`),
  commentsCount: integer("comments_count").notNull().default(0),
});

export type AnswerStats = InferSelectModel<typeof answerStats>;
