import { useMutation } from '@tanstack/react-query'
import type { RegisterFormValues } from '@/features/auth/domain/auth.types'
import { authRepository } from '@/features/auth/infrastructure/authRepositoryProvider'

export function useRegisterMutation() {
  return useMutation({
    mutationFn: (values: RegisterFormValues) => authRepository.register(values),
  })
}
