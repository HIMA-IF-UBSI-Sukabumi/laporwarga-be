import { Inject, Injectable } from '@nestjs/common';
import { CategoryNotFoundError } from '../domain/category.error.js';
import { CATEGORY_PORT, type CategoryPort } from '../domain/category.port.js';

@Injectable()
export class DeleteCategoryUseCase {
  constructor(
    @Inject(CATEGORY_PORT) private readonly categoryPort: CategoryPort,
  ) {}

  async execute(id: string): Promise<{ message: string }> {
    const deleted = await this.categoryPort.deleteCategory(id);
    if (!deleted) {
      throw new CategoryNotFoundError();
    }
    return { message: 'Kategori berhasil dihapus.' };
  }
}
