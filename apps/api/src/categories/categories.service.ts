import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { categories, type Database } from '@workspace/db';
import type { CategoryType } from '@workspace/validations/category';
import { asc } from 'drizzle-orm';
import { equalsIgnoreCase } from '../lib/like.js';

const categoryColumns = { id: categories.id, name: categories.name };

@Injectable()
export class CategoriesService {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  async create({ name }: CategoryType) {
    const [created] = await this.db
      .insert(categories)
      .values({ name })
      .onConflictDoNothing()
      .returning(categoryColumns);
    if (created) return created;

    const [existing] = await this.db
      .select(categoryColumns)
      .from(categories)
      .where(equalsIgnoreCase(categories.name, name));
    return existing;
  }

  list() {
    return this.db
      .select(categoryColumns)
      .from(categories)
      .orderBy(asc(categories.name));
  }
}
