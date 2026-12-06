import { PaginatedResult, PaginationQuery } from "../../../shared/domain/pagination.js"
import { Category, CreateCategoryInput } from "./category.entity.js"

export const CATEGORY_PORT = Symbol('CATEGORY_PORT')

export interface CategoryPort {
  createCategory(input: CreateCategoryInput): Promise<Category>
  findAll(query: PaginationQuery): Promise<PaginatedResult<Category>>
  findBySlug(slug: string): Promise<Category | undefined>
}