import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { count, eq } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import {
  createPaginatedResult,
  getPaginationOffset,
  type PaginatedResult,
  type PaginationQuery,
} from '../../../../shared/domain/pagination.js';
import { getPgErrorCode } from '../../../../shared/infrastructure/database/pg-error.js';
import {
  categories,
  type CategoryRecord,
} from '../../../../shared/infrastructure/database/schema/categories.schema.js';
import type {
  Category,
  CreateCategoryInput,
  UpdateCategoryInput,
} from '../../domain/category.entity.js';
import {
  CategoryInUseError,
  CategorySlugAlreadyExistsError,
} from '../../domain/category.error.js';
import type { CategoryPort } from '../../domain/category.port.js';

function toDomainCategory(record: CategoryRecord): Category {
  return {
    id: record.id,
    name: record.name,
    slug: record.slug,
    description: record.description ?? '',
    hint: record.hint ?? '',
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

@Injectable()
export class DrizzleCategoryAdapter implements CategoryPort {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}

  async createCategory(input: CreateCategoryInput): Promise<Category> {
    try {
      const [created] = await this.db
        .insert(categories)
        .values({
          name: input.name,
          slug: input.slug,
          description: input.description,
          hint: input.hint,
        })
        .returning();

      return toDomainCategory(created);
    } catch (error) {
      if (getPgErrorCode(error) === '23505') {
        throw new CategorySlugAlreadyExistsError();
      }
      throw error;
    }
  }

  async findAll(query: PaginationQuery): Promise<PaginatedResult<Category>> {
    const [rows, [{ total }]] = await Promise.all([
      this.db
        .select()
        .from(categories)
        .limit(query.limit)
        .offset(getPaginationOffset(query)),
      this.db.select({ total: count() }).from(categories),
    ]);

    return createPaginatedResult(
      rows.map(toDomainCategory),
      Number(total),
      query,
    );
  }

  async findBySlug(slug: string): Promise<Category | undefined> {
    const [found] = await this.db
      .select()
      .from(categories)
      .where(eq(categories.slug, slug))
      .limit(1);

    return found ? toDomainCategory(found) : undefined;
  }

  async updateCategory(
    id: string,
    input: UpdateCategoryInput,
  ): Promise<Category | undefined> {
    const changes: Partial<typeof categories.$inferInsert> = {};
    if (input.name !== undefined) changes.name = input.name;
    if (input.slug !== undefined) changes.slug = input.slug;
    if (input.description !== undefined) changes.description = input.description;
    if (input.hint !== undefined) changes.hint = input.hint;

    try {
      const [updated] = await this.db
        .update(categories)
        .set(changes)
        .where(eq(categories.id, id))
        .returning();

      return updated ? toDomainCategory(updated) : undefined;
    } catch (error) {
      if (getPgErrorCode(error) === '23505') {
        throw new CategorySlugAlreadyExistsError();
      }
      throw error;
    }
  }

  async deleteCategory(id: string): Promise<boolean> {
    try {
      const deleted = await this.db
        .delete(categories)
        .where(eq(categories.id, id))
        .returning({ id: categories.id });

      return deleted.length > 0;
    } catch (error) {
      if (getPgErrorCode(error) === '23503') {
        throw new CategoryInUseError();
      }
      throw error;
    }
  }
}
