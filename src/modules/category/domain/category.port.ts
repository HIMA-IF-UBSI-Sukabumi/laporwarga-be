import { PaginatedResult, PaginationQuery } from "../../../shared/domain/pagination.js"
import { Category } from "./category.entity.js"

export const CATEGORY_PORT = Symbol('CATEGORY_PORT')

export interface CategoryPort {
  findAll(query: PaginationQuery): Promise<PaginatedResult<Category>>
}