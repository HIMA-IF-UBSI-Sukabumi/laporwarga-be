import type { Category } from '../domain/category.entity.js';
import type { CategoryPort } from '../domain/category.port.js';
import { CreateCategoryUseCase } from './create-category.use-case.js';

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

describe('CreateCategoryUseCase', () => {
  it('creates and returns a category', async () => {
    const now = new Date();
    const created: Category = {
      id: 'cat-1',
      name: 'Jalan Rusak',
      slug: 'jalan-rusak',
      description: 'Laporan jalan berlubang atau rusak.',
      hint: 'Foto kondisi jalan',
      createdAt: now,
      updatedAt: now,
    };

    const createCategoryMock = vi.fn().mockResolvedValue(created);
    const categoryPort = createMockCategoryPort({
      createCategory: createCategoryMock,
    });
    const useCase = new CreateCategoryUseCase(categoryPort);

    const input = {
      name: 'Jalan Rusak',
      slug: 'jalan-rusak',
      description: 'Laporan jalan berlubang atau rusak.',
      hint: 'Foto kondisi jalan',
    };
    const result = await useCase.execute(input);

    expect(createCategoryMock).toHaveBeenCalledWith(input);
    expect(result).toEqual(created);
  });
});
