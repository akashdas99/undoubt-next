import { InferSelectModel, sql } from "drizzle-orm";
import { pgTable, uniqueIndex, varchar } from "drizzle-orm/pg-core";
import { primaryId } from "../helpers/id.js";

export const categories = pgTable(
  "categories",
  {
    id: primaryId(),
    name: varchar("name", { length: 100 }).notNull(),
  },
  (table) => [
    uniqueIndex("categories_name_lower_idx").on(sql`lower(${table.name})`),
  ],
);

export type Category = InferSelectModel<typeof categories>;
