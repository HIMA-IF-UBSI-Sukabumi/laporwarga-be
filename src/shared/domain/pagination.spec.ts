import {
  createPaginatedResult,
  getPaginationOffset,
} from './pagination.js';

describe('pagination helpers', () => {
  it('computes SQL offset from page and limit', () => {
    expect(getPaginationOffset({ page: 1, limit: 10 })).toBe(0);
    expect(getPaginationOffset({ page: 3, limit: 15 })).toBe(30);
  });

  it('builds metadata for middle pages', () => {
    const result = createPaginatedResult(['a', 'b'], 25, {
      page: 2,
      limit: 10,
    });

    expect(result).toEqual({
      data: ['a', 'b'],
      meta: {
        page: 2,
        limit: 10,
        totalItems: 25,
        totalPages: 3,
        hasNextPage: true,
        hasPreviousPage: true,
      },
    });
  });

  it('handles empty results cleanly', () => {
    const result = createPaginatedResult([], 0, { page: 1, limit: 10 });

    expect(result.meta).toEqual({
      page: 1,
      limit: 10,
      totalItems: 0,
      totalPages: 0,
      hasNextPage: false,
      hasPreviousPage: false,
    });
  });
});
