import { sql, type AnyColumn } from 'drizzle-orm';

// Drizzle has no arithmetic operators, so column math lives here and nowhere else
export const increment = (column: AnyColumn, by: number = 1) =>
  sql<number>`${column} + ${by}`;
