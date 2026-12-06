import { Injectable } from "@nestjs/common";
import { CategoryPort } from "../../domain/category.port.js";
import { InjectDrizzle } from "@nestjs/drizzle";
import { NodePgDatabase } from "drizzle-orm/node-postgres";
import { createPaginatedResult, getPaginationOffset, PaginatedResult, PaginationQuery } from "../../../../shared/domain/pagination.js";
import { CreateCategoryInput, type Category } from "../../domain/category.entity.js";
import { categories, CategoryRecord } from "../../../../shared/infrastructure/database/schema/categories.schema.js";
import { count, eq } from "drizzle-orm";

function toDomainCategory(record: CategoryRecord): Category {
  return {
    id: record.id,
    name: record.name,
    slug: record.slug,
    description: record.description ?? "",
    hint: record.hint ?? "",
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  }
}

@Injectable()
export class DrizzleCategoryAdapter implements CategoryPort {
  constructor(
    @InjectDrizzle() private readonly db: NodePgDatabase
  ) { }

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
        .returning()

      return toDomainCategory(created)
    } catch (error) {
      throw error
    }
  }

  async findAll(query: PaginationQuery): Promise<PaginatedResult<Category>> {
    const [rows, [{ total }]] = await Promise.all([
      this.db
        .select()
        .from(categories)
        .limit(query.limit)
        .offset(getPaginationOffset(query)),
      this.db
        .select({ total: count() })
        .from(categories),
    ])

    return createPaginatedResult(rows.map(toDomainCategory), Number(total), query)
  }

  async findBySlug(slug: string): Promise<Category | undefined> {
    const [found] = await this.db
      .select()
      .from(categories)
      .where(eq(categories.slug, slug))
      .limit(1)

    return found ? toDomainCategory(found) : undefined
  }
}