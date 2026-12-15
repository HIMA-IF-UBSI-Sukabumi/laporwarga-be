import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '@/features/auth/application/authStore'
import { authRepository } from '@/features/auth/infrastructure/authRepositoryProvider'

export function useLogoutMutation() {
  const clearSession = useAuthStore((state) => state.clearSession)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      const token = useAuthStore.getState().accessToken
      if (token) {
        await authRepository.logout()
      }
    },
    onSettled: () => {
      clearSession()
      queryClient.clear()
    },
  })
}
