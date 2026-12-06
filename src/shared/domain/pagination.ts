export const DEFAULT_PAGE = 1;
export const DEFAULT_LIMIT = 10;
export const MAX_LIMIT = 100;

export interface PaginationQuery {
  page: number;
  limit: number;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface PaginatedResult<T> {
  data: T[];
  meta: PaginationMeta;
}

export function getPaginationOffset(query: PaginationQuery): number {
  return (query.page - 1) * query.limit;
}

export function createPaginatedResult<T>(
  data: T[],
  totalItems: number,
  query: PaginationQuery,
): PaginatedResult<T> {
  const totalPages =
    totalItems === 0 ? 0 : Math.ceil(totalItems / query.limit);

  return {
    data,
    meta: {
      page: query.page,
      limit: query.limit,
      totalItems,
      totalPages,
      hasNextPage: query.page < totalPages,
      hasPreviousPage: query.page > 1 && totalPages > 0,
    },
  };
}
