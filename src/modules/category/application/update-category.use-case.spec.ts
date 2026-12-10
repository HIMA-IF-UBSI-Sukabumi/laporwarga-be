import type { Category } from '../domain/category.entity.js';
import { CategoryNotFoundError } from '../domain/category.error.js';
import type { CategoryPort } from '../domain/category.port.js';
import { UpdateCategoryUseCase } from './update-category.use-case.js';

function createMockCategoryPort(
  overrides: Partial<CategoryPort> = {},
): CategoryPort {
  return {
    createCategory: vi.fn(),
    findAll: vi.fn(),
    findBySlug: vi.fn(),
    updateCategory: vi.fn(),
    deleteCategory: vi.fn(),
    ...overrides,
  };
}

describe('UpdateCategoryUseCase', () => {
  it('updates and returns category when found', async () => {
    const now = new Date();
    const updated: Category = {
      id: 'cat-1',
      name: 'Jalan Berlubang',
      slug: 'jalan-berlubang',
      description: 'Deskripsi baru',
      hint: 'Hint baru',
      createdAt: now,
      updatedAt: now,
    };

    const updateCategoryMock = vi.fn().mockResolvedValue(updated);
    const categoryPort = createMockCategoryPort({
      updateCategory: updateCategoryMock,
    });
    const useCase = new UpdateCategoryUseCase(categoryPort);

    const result = await useCase.execute('cat-1', { name: 'Jalan Berlubang' });

    expect(updateCategoryMock).toHaveBeenCalledWith('cat-1', {
      name: 'Jalan Berlubang',
    });
    expect(result).toEqual(updated);
  });

  it('throws CategoryNotFoundError when category does not exist', async () => {
    const categoryPort = createMockCategoryPort({
      updateCategory: vi.fn().mockResolvedValue(undefined),
    });
    const useCase = new UpdateCategoryUseCase(categoryPort);

    await expect(
      useCase.execute('missing-id', { name: 'Jalan Berlubang' }),
    ).rejects.toThrow(CategoryNotFoundError);
  });
});
