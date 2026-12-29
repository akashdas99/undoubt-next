import { QUESTION_TITLE_MAX_LENGTH } from "@workspace/constants";
import { sql } from "drizzle-orm";
import { AnyPgColumn, index, pgTable, text, uuid, varchar } from "drizzle-orm/pg-core";
import { primaryId } from "../helpers/id.js";
import { createdAt, updatedAt } from "../helpers/timestamps.js";
import { answers } from "./answers.js";
import { users } from "./users.js";

export const questions = pgTable(
  "questions",
  {
    id: primaryId(),
    title: varchar("title", { length: QUESTION_TITLE_MAX_LENGTH }).notNull(),
    description: text("description").notNull(),
    authorId: uuid("author_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    slug: varchar("slug", { length: 255 }).notNull().unique(),
    acceptedAnswerId: uuid("accepted_answer_id").references(
      (): AnyPgColumn => answers.id,
      { onDelete: "set null" },
    ),
    createdAt,
    updatedAt,
  },
  (table) => [
    index("questions_created_at_id_idx").on(table.createdAt, table.id),
    index("questions_updated_at_id_idx").on(table.updatedAt.desc(), table.id.desc()),
    index("questions_author_id_idx").on(table.authorId),
    index("questions_accepted_answer_id_idx")
      .on(table.acceptedAnswerId)
      .where(sql`${table.acceptedAnswerId} IS NOT NULL`),
    index("questions_title_trgm_idx")
      .using("gin", table.title.op("gin_trgm_ops")),
    index("questions_description_trgm_idx")
      .using("gin", table.description.op("gin_trgm_ops")),
  ],
);