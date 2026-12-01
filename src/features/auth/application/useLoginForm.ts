import { useMutation } from '@tanstack/react-query'
import { useAuthStore } from '@/features/auth/application/authStore'
import type { LoginFormValues } from '@/features/auth/domain/auth.types'
import { authRepository } from '@/features/auth/infrastructure/authRepositoryProvider'

export function useLoginMutation() {
  const setSession = useAuthStore((state) => state.setSession)

  return useMutation({
    mutationFn: (values: LoginFormValues) => authRepository.login(values),
    onSuccess: (session) => {
      if (session.accessToken) {
        setSession(session)
      }
    },
  })
}
