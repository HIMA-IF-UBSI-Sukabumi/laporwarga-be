import type { AuthRepository } from '@/features/auth/domain/authRepository'
import { axiosAuthRepository } from './axiosAuthRepository'

export const authRepository: AuthRepository = axiosAuthRepository
