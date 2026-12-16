import z from "zod";
import { paginationQuerySchema } from "../../../../shared/infrastructure/http/pagination.schema.js";

export const createUserSchema = z.object({
  fullName: z
    .string({ message: 'Nama lengkap wajib diisi.' })
    .trim()
    .min(3, 'Nama lengkap minimal 3 karakter.')
    .max(80, 'Nama lengkap maksimal 80 karakter.'),
  email: z
    .string({ message: 'Email wajib diisi.' })
    .trim()
    .toLowerCase()
    .pipe(z.email('Format email belum sesuai.')),
  password: z
    .string({ message: 'Kata sandi wajib diisi.' })
    .min(8, 'Kata sandi minimal 8 karakter.')
    .regex(
      /^(?=.*[a-zA-Z])(?=.*\d)/,
      'Kata sandi harus mengandung kombinasi huruf dan angka.',
  ),
  role: z.enum(['admin', 'warga']).default('warga'),
})

export const updateUserSchema = z.object({
  fullName: z
    .string({ message: 'Nama lengkap wajib diisi.' })
    .trim()
    .min(3, 'Nama lengkap minimal 3 karakter.')
    .max(80, 'Nama lengkap maksimal 80 karakter.')
    .optional(),
  email: z
    .string({ message: 'Email wajib diisi.' })
    .trim()
    .toLowerCase()
    .pipe(z.email('Format email belum sesuai.'))
    .optional(),
  password: z
    .string({ message: 'Kata sandi wajib diisi.' })
    .min(8, 'Kata sandi minimal 8 karakter.')
    .regex(
      /^(?=.*[a-zA-Z])(?=.*\d)/,
      'Kata sandi harus mengandung kombinasi huruf dan angka.',
    )
    .optional(),
  role: z.enum(['admin', 'warga']).optional(),
}).refine((data) => Object.values(data).some((v) => v !== undefined), {
  message: 'Minimal satu field harus diisi untuk memperbarui pengguna.',
});

export const findUsersQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().optional(),
});

export type CreateUserDTO = z.infer<typeof createUserSchema>
export type UpdateUserDTO = z.infer<typeof updateUserSchema>
export type FindUsersQueryDTO = z.infer<typeof findUsersQuerySchema>
