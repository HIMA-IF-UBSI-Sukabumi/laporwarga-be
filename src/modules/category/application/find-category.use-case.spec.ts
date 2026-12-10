import type { Category } from '../domain/category.entity.js';
import { CategoryNotFoundError } from '../domain/category.error.js';
import type { CategoryPort } from '../domain/category.port.js';
import { FindCategoryUseCase } from './find-category.use-case.js';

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

describe('FindCategoryUseCase', () => {
  const now = new Date();
  const sampleCategory: Category = {
    id: 'cat-1',
    name: 'Jalan Rusak',
    slug: 'jalan-rusak',
    description: 'Laporan jalan berlubang atau rusak.',
    hint: 'Foto kondisi jalan',
    createdAt: now,
    updatedAt: now,
  };

  it('returns paginated categories in findAll', async () => {
    const paginated = {
      data: [sampleCategory],
      meta: { total: 1, page: 1, limit: 10, totalPages: 1 },
    };
    const findAllMock = vi.fn().mockResolvedValue(paginated);
    const categoryPort = createMockCategoryPort({
      findAll: findAllMock,
    });
    const useCase = new FindCategoryUseCase(categoryPort);

    const result = await useCase.findAll({ page: 1, limit: 10 });

    expect(findAllMock).toHaveBeenCalledWith({ page: 1, limit: 10 });
    expect(result).toEqual(paginated);
  });

  it('returns category by slug when found', async () => {
    const findBySlugMock = vi.fn().mockResolvedValue(sampleCategory);
    const categoryPort = createMockCategoryPort({
      findBySlug: findBySlugMock,
    });
    const useCase = new FindCategoryUseCase(categoryPort);

    const result = await useCase.findBySlug('jalan-rusak');

    expect(findBySlugMock).toHaveBeenCalledWith('jalan-rusak');
    expect(result).toEqual(sampleCategory);
  });

  it('throws CategoryNotFoundError when slug is not found', async () => {
    const categoryPort = createMockCategoryPort({
      findBySlug: vi.fn().mockResolvedValue(undefined),
    });
    const useCase = new FindCategoryUseCase(categoryPort);

    await expect(useCase.findBySlug('unknown')).rejects.toThrow(
      CategoryNotFoundError,
    );
  });
});
