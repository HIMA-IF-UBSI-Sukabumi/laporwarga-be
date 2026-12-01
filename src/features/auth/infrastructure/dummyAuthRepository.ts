import type {
  AuthSessionPreview,
  LoginFormValues,
  RegisterFormValues,
} from '@/features/auth/domain/auth.types'
import type { AuthRepository } from '@/features/auth/domain/authRepository'

export const dummyAuthRepository: AuthRepository = {
  async login(values: LoginFormValues): Promise<AuthSessionPreview> {
    await new Promise((resolve) => window.setTimeout(resolve, 450))
    return {
      fullName: 'Warga Simulasi',
      email: values.email.trim(),
    }
  },

  async register(values: RegisterFormValues): Promise<AuthSessionPreview> {
    await new Promise((resolve) => window.setTimeout(resolve, 500))
    return {
      fullName: values.fullName.trim(),
      email: values.email.trim(),
    }
  },
}
