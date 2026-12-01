import { z } from 'zod'
import type { PasswordChecks } from '@/features/auth/domain/auth.types'

export function getPasswordChecks(password = ''): PasswordChecks {
  const value = String(password)
  return {
    minLength: value.length >= 8,
    hasLetter: /[a-zA-Z]/.test(value),
    hasNumber: /\d/.test(value),
  }
}

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Alamat email wajib diisi.')
    .pipe(
      z.email(
        'Format email belum sesuai. Gunakan contoh seperti nama@email.com.',
      ),
    ),
  password: z
    .string()
    .min(1, 'Kata sandi wajib diisi.')
    .min(6, 'Kata sandi minimal terdiri dari 6 karakter.'),
})

export type LoginSchemaValues = z.infer<typeof loginSchema>

export const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(1, 'Nama lengkap wajib diisi.')
      .min(3, 'Nama lengkap minimal terdiri dari 3 karakter.')
      .max(80, 'Nama lengkap maksimal 80 karakter.'),
    email: z
      .string()
      .trim()
      .min(1, 'Alamat email wajib diisi.')
      .pipe(
        z.email(
          'Format email belum sesuai. Gunakan contoh seperti warga@email.com.',
        ),
      ),
    password: z
      .string()
      .min(1, 'Kata sandi wajib dibuat.')
      .refine(
        (val) => {
          const checks = getPasswordChecks(val)
          return checks.minLength && checks.hasLetter && checks.hasNumber
        },
        'Gunakan minimal 8 karakter dengan kombinasi huruf dan angka agar akun lebih aman.',
      ),
    confirmPassword: z.string().min(1, 'Konfirmasi kata sandi wajib diisi.'),
    agreedToTerms: z
      .boolean()
      .refine(
        (val) => val === true,
        'Anda perlu menyetujui ketentuan penggunaan layanan LaporWarga untuk mendaftar.',
      ),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message:
      'Konfirmasi kata sandi belum sama dengan kata sandi yang Anda ketik.',
    path: ['confirmPassword'],
  })

export type RegisterSchemaValues = z.infer<typeof registerSchema>
