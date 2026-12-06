import { Inject, Injectable } from "@nestjs/common";
import { CATEGORY_PORT, type CategoryPort } from "../domain/category.port.js";
import { PaginatedResult, PaginationQuery } from "../../../shared/domain/pagination.js";
import { Category } from "../domain/category.entity.js";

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
}
