import { z } from 'zod'

export const adminCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, 'Nama kategori wajib diisi minimal 3 karakter.'),
  description: z
    .string()
    .trim()
    .min(10, 'Deskripsi kategori minimal 10 karakter.'),
  hint: z.string().trim().optional(),
})

export type AdminCategorySchemaValues = z.infer<typeof adminCategorySchema>
