import { Injectable } from "@nestjs/common";
import { CategoryPort } from "../../domain/category.port.js";
import { InjectDrizzle } from "@nestjs/drizzle";
import { NodePgDatabase } from "drizzle-orm/node-postgres";
import { createPaginatedResult, getPaginationOffset, PaginatedResult, PaginationQuery } from "../../../../shared/domain/pagination.js";
import { type Category } from "../../domain/category.entity.js";
import { categories, CategoryRecord } from "../../../../shared/infrastructure/database/schema/categories.schema.js";
import { count } from "drizzle-orm";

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
}