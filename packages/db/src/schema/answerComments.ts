import { InferSelectModel } from "drizzle-orm";
import { index, pgTable, text, uuid } from "drizzle-orm/pg-core";
import { primaryId } from "../helpers/id.js";
import { createdAt, updatedAt } from "../helpers/timestamps.js";
import { answers } from "./answers.js";
import { users } from "./users.js";

export const answerComments = pgTable(
  "answer_comments",
  {
    id: primaryId(),
    description: text("description").notNull(),
    authorId: uuid("author_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    answerId: uuid("answer_id")
      .notNull()
      .references(() => answers.id, { onDelete: "cascade" }),
    createdAt,
    updatedAt,
  },
  (table) => ({
    answerCreatedIdx: index("answer_comments_answer_created_idx").on(
      table.answerId,
      table.createdAt,
      table.id,
    ),
    authorIdIdx: index("answer_comments_author_id_idx").on(table.authorId),
  }),
);

export type AnswerComment = InferSelectModel<typeof answerComments>;
