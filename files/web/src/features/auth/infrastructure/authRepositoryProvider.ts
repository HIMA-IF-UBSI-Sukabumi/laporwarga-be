import type { AuthRepository } from '@/features/auth/domain/authRepository'
import { dummyAuthRepository } from '@/features/auth/infrastructure/dummyAuthRepository'
// Saat backend API sudah siap, ganti dummyAuthRepository -> axiosAuthRepository
// import { axiosAuthRepository } from '@/features/auth/infrastructure/axiosAuthRepository'

export const authRepository: AuthRepository = dummyAuthRepository
