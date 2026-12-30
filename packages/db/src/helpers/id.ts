import { sql } from "drizzle-orm";
import { uuid } from "drizzle-orm/pg-core";

// uuidv7() is built into Postgres 18+: time-ordered ids keep btree inserts sequential
export const primaryId = () => uuid("id").primaryKey().default(sql`uuidv7()`);
