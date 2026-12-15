export interface LoginFormValues {
  email: string
  password: string
}

export interface LoginValidationErrors {
  email?: string
  password?: string
}

export interface RegisterFormValues {
  fullName: string
  email: string
  password: string
  confirmPassword: string
  agreedToTerms: boolean
}

export interface RegisterValidationErrors {
  fullName?: string
  email?: string
  password?: string
  confirmPassword?: string
  agreedToTerms?: string
}

export interface PasswordChecks {
  minLength: boolean
  hasLetter: boolean
  hasNumber: boolean
}

export type UserRole = 'warga' | 'admin'

export interface AuthSessionPreview {
  fullName: string
  email: string
  role?: UserRole
  accessToken?: string
}
