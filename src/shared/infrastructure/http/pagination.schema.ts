import { z } from 'zod';
import {
  DEFAULT_LIMIT,
  DEFAULT_PAGE,
  MAX_LIMIT,
} from '../../domain/pagination.js';

export const paginationQuerySchema = z.object({
  page: z.coerce
    .number({ message: 'Page harus berupa angka.' })
    .int('Page harus berupa bilangan bulat.')
    .min(1, 'Page minimal 1.')
    .default(DEFAULT_PAGE),
  limit: z.coerce
    .number({ message: 'Limit harus berupa angka.' })
    .int('Limit harus berupa bilangan bulat.')
    .min(1, 'Limit minimal 1.')
    .max(MAX_LIMIT, `Limit maksimal ${MAX_LIMIT}.`)
    .default(DEFAULT_LIMIT),
});

export type PaginationQueryDto = z.infer<typeof paginationQuerySchema>;
