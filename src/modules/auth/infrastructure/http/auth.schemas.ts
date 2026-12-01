import { z } from 'zod';

export const registerSchema = z.object({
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
});

export const loginSchema = z.object({
  email: z
    .string({ message: 'Email wajib diisi.' })
    .trim()
    .toLowerCase()
    .pipe(z.email('Format email belum sesuai.')),
  password: z
    .string({ message: 'Kata sandi wajib diisi.' })
    .min(6, 'Kata sandi minimal 6 karakter.'),
});

export type RegisterDto = z.infer<typeof registerSchema>;
export type LoginDto = z.infer<typeof loginSchema>;
