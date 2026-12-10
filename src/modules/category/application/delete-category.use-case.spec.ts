import { CategoryNotFoundError } from '../domain/category.error.js';
import type { CategoryPort } from '../domain/category.port.js';
import { DeleteCategoryUseCase } from './delete-category.use-case.js';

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

describe('DeleteCategoryUseCase', () => {
  it('deletes category and returns confirmation message', async () => {
    const deleteCategoryMock = vi.fn().mockResolvedValue(true);
    const categoryPort = createMockCategoryPort({
      deleteCategory: deleteCategoryMock,
    });
    const useCase = new DeleteCategoryUseCase(categoryPort);

    const result = await useCase.execute('cat-1');

    expect(deleteCategoryMock).toHaveBeenCalledWith('cat-1');
    expect(result).toEqual({ message: 'Kategori berhasil dihapus.' });
  });

  it('throws CategoryNotFoundError when category does not exist', async () => {
    const categoryPort = createMockCategoryPort({
      deleteCategory: vi.fn().mockResolvedValue(false),
    });
    const useCase = new DeleteCategoryUseCase(categoryPort);

    await expect(useCase.execute('missing-id')).rejects.toThrow(
      CategoryNotFoundError,
    );
  });
});
