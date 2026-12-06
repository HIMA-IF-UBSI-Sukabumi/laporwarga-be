import { Inject, Injectable } from "@nestjs/common";
import { CATEGORY_PORT, type CategoryPort } from "../domain/category.port.js";
import { Category, CreateCategoryInput } from "../domain/category.entity.js";

@Injectable()
export class CreateCategoryUseCase {
  constructor(
    @Inject(CATEGORY_PORT) private readonly categoryPort: CategoryPort
  ) { }

  async execute(input: CreateCategoryInput): Promise<Category> {
    const result = await this.categoryPort.createCategory(input)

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
