import { z } from 'zod'

const PASSWORD_REGEX = /^(?=.*[a-zA-Z])(?=.*\d)/

export const createAdminUserSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(3, 'Nama lengkap minimal 3 karakter.')
    .max(80, 'Nama lengkap maksimal 80 karakter.'),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email('Format email belum sesuai.'),
  password: z
    .string()
    .min(8, 'Kata sandi minimal 8 karakter.')
    .regex(
      PASSWORD_REGEX,
      'Kata sandi harus mengandung kombinasi huruf dan angka.',
    ),
  role: z.enum(['admin', 'warga']),
})

export const updateAdminUserSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(3, 'Nama lengkap minimal 3 karakter.')
    .max(80, 'Nama lengkap maksimal 80 karakter.'),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email('Format email belum sesuai.'),
  password: z
    .string()
    .refine(
      (val) => val === '' || (val.length >= 8 && PASSWORD_REGEX.test(val)),
      'Kata sandi minimal 8 karakter dengan kombinasi huruf dan angka.',
    ),
  role: z.enum(['admin', 'warga']),
})

export type CreateAdminUserSchemaValues = z.infer<typeof createAdminUserSchema>
export type UpdateAdminUserSchemaValues = z.infer<typeof updateAdminUserSchema>
