import { index, pgTable, primaryKey, uuid } from "drizzle-orm/pg-core";
import { categories } from "./categories.js";
import { questions } from "./questions.js";

export const questionCategories = pgTable(
  "question_categories",
  {
    questionId: uuid("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "cascade" }),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "cascade" }),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.questionId, table.categoryId] }),
    categoryIdIdx: index("question_categories_category_id_idx").on(
      table.categoryId,
    ),
  }),
);
