import { Inject, Injectable } from "@nestjs/common";
import { CATEGORY_PORT, type CategoryPort } from "../domain/category.port.js";
import { PaginatedResult, PaginationQuery } from "../../../shared/domain/pagination.js";
import { Category } from "../domain/category.entity.js";
import { CategoryNotFoundError } from "../domain/category.error.js";

@Injectable()
export class FindCategoryUseCase {
  constructor(
    @Inject(CATEGORY_PORT) private readonly categoryPort: CategoryPort
  ) { }

  async findAll(query: PaginationQuery): Promise<PaginatedResult<Category>> {
    const result = await this.categoryPort.findAll(query)

    return {
      data: result.data.map((c) => {
        return {
          id: c.id,
          name: c.name,
          slug: c.slug,
          description: c.description,
          hint: c.hint,
          createdAt: c.createdAt,
          updatedAt: c.updatedAt,
        }
      }),
      meta: result.meta,
    }
  }

  async findBySlug(slug: string): Promise<Category> {
    const result = await this.categoryPort.findBySlug(slug)

    if (!result) {
      throw new CategoryNotFoundError()
    }

    return {
      id: result.id,
      name: result.name,
      slug: result.slug,
      description: result.description,
      hint: result.hint,
      createdAt: result.createdAt,
      updatedAt: result.updatedAt,
    }
  }
}
