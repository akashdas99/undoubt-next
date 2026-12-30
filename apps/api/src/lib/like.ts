import { ilike, type AnyColumn } from 'drizzle-orm';

export const escapeLike = (s: string) => s.replace(/[\\%_]/g, '\\$&');

export const equalsIgnoreCase = (column: AnyColumn, value: string) =>
  ilike(column, escapeLike(value));
