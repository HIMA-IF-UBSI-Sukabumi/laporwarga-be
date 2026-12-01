import { axiosClient } from '@/shared/api/axiosClient'
import type {
  AuthSessionPreview,
  LoginFormValues,
  RegisterFormValues,
} from '@/features/auth/domain/auth.types'
import type { AuthRepository } from '@/features/auth/domain/authRepository'

export const axiosAuthRepository: AuthRepository = {
  async login(values: LoginFormValues): Promise<AuthSessionPreview> {
    const response = await axiosClient.post<AuthSessionPreview>(
      '/api/auth/login',
      values,
    )
    return response.data
  },

  async register(values: RegisterFormValues): Promise<AuthSessionPreview> {
    const response = await axiosClient.post<AuthSessionPreview>(
      '/api/auth/register',
      {
        fullName: values.fullName.trim(),
        email: values.email.trim(),
        password: values.password,
      },
    )
    return response.data
  },
}
