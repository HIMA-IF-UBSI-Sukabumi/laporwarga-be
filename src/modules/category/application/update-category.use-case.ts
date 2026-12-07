import { Inject, Injectable } from '@nestjs/common';
import type { Category, UpdateCategoryInput } from '../domain/category.entity.js';
import { CategoryNotFoundError } from '../domain/category.error.js';
import { CATEGORY_PORT, type CategoryPort } from '../domain/category.port.js';

@Injectable()
export class UpdateCategoryUseCase {
  constructor(
    @Inject(CATEGORY_PORT) private readonly categoryPort: CategoryPort,
  ) {}

  async execute(id: string, input: UpdateCategoryInput): Promise<Category> {
    const updated = await this.categoryPort.updateCategory(id, input);
    if (!updated) {
      throw new CategoryNotFoundError();
    }
    return updated;
  }
}
