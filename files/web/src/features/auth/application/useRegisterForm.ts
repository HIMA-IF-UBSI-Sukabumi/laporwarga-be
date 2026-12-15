import { useMutation } from '@tanstack/react-query'
import { useAuthStore } from '@/features/auth/application/authStore'
import type { RegisterFormValues } from '@/features/auth/domain/auth.types'
import { authRepository } from '@/features/auth/infrastructure/authRepositoryProvider'

export function useRegisterMutation() {
  const setSession = useAuthStore((state) => state.setSession)

  return useMutation({
    mutationFn: (values: RegisterFormValues) => authRepository.register(values),
    onSuccess: (session) => {
      if (session.accessToken) {
        setSession(session)
      }
    },
  })
}
