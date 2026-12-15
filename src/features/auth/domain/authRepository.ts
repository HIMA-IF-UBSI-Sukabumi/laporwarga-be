import type {
  AuthSessionPreview,
  LoginFormValues,
  RegisterFormValues,
} from '@/features/auth/domain/auth.types'

export interface AuthRepository {
  login(values: LoginFormValues): Promise<AuthSessionPreview>
  register(values: RegisterFormValues): Promise<AuthSessionPreview>
  logout(): Promise<void>
}
