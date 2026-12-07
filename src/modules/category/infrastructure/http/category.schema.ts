import { z } from 'zod';

export const CreateCategorySchema = z.object({
  name: z.string({ message: 'Nama kategori harus diisi' }).trim().min(2),
  slug: z.string({ message: 'Slug kategori harus diisi' }).trim().min(2),
  description: z.string().trim().optional(),
  hint: z.string().trim().optional(),
});

export const UpdateCategorySchema = CreateCategorySchema.partial();

export type CreateCategoryDTO = z.infer<typeof CreateCategorySchema>;
export type UpdateCategoryDTO = z.infer<typeof UpdateCategorySchema>;
