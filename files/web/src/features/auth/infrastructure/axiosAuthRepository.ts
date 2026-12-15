import { axiosClient, unwrapApiData } from '@/shared/api/axiosClient'
import type {
  AuthSessionPreview,
  LoginFormValues,
  RegisterFormValues,
} from '@/features/auth/domain/auth.types'
import type { AuthRepository } from '@/features/auth/domain/authRepository'

export const axiosAuthRepository: AuthRepository = {
  async login(values: LoginFormValues): Promise<AuthSessionPreview> {
    const response = await axiosClient.post<
      AuthSessionPreview | { data: AuthSessionPreview }
    >('/auth/login', {
      email: values.email.trim(),
      password: values.password,
    })
    return unwrapApiData(response.data)
  },

  async register(values: RegisterFormValues): Promise<AuthSessionPreview> {
    const response = await axiosClient.post<
      AuthSessionPreview | { data: AuthSessionPreview }
    >('/auth/register', {
      fullName: values.fullName.trim(),
      email: values.email.trim(),
      password: values.password,
    })
    return unwrapApiData(response.data)
  },

  async logout(): Promise<void> {
    await axiosClient.post('/auth/logout')
  },
}
