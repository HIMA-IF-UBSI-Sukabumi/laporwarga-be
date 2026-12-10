import { z } from 'zod';

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const CreateCategorySchema = z.object({
  name: z.string({ message: 'Nama kategori harus diisi' }).trim().min(2),
  slug: z
    .string({ message: 'Slug kategori harus diisi' })
    .trim()
    .toLowerCase()
    .min(2)
    .regex(
      SLUG_REGEX,
      'Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung (-).',
    ),
  description: z.string().trim().optional(),
  hint: z.string().trim().optional(),
});

export const UpdateCategorySchema = CreateCategorySchema.partial().refine(
  (data) => Object.values(data).some((v) => v !== undefined),
  { message: 'Minimal satu field harus diisi untuk memperbarui kategori.' },
);

export type CreateCategoryDTO = z.infer<typeof CreateCategorySchema>;
export type UpdateCategoryDTO = z.infer<typeof UpdateCategorySchema>;
