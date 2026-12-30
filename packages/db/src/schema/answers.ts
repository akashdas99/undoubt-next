import { InferSelectModel } from "drizzle-orm";
import { index, pgTable, text, uuid } from "drizzle-orm/pg-core";
import { primaryId } from "../helpers/id.js";
import { createdAt, updatedAt } from "../helpers/timestamps.js";
import { questions } from "./questions.js";
import { users } from "./users.js";

export const answers = pgTable(
  "answers",
  {
    id: primaryId(),
    description: text("description").notNull(),
    authorId: uuid("author_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    questionId: uuid("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "cascade" }),
    createdAt,
    updatedAt,
  },
  (table) => [
    index("answers_question_id_created_at_id_idx").on(
      table.questionId,
      table.createdAt,
      table.id,
    ),
    index("answers_author_id_idx").on(table.authorId),
  ],
);

export type Answer = InferSelectModel<typeof answers>;