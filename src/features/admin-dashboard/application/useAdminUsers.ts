import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type {
  AdminUserFilterParams,
  CreateAdminUserPayload,
  UpdateAdminUserPayload,
} from '@/features/admin-dashboard/domain/adminUser.types'
import { adminRepository } from '@/features/admin-dashboard/infrastructure/adminRepositoryProvider'
import { useAuthStore } from '@/features/auth/application/authStore'

export const adminUserKeys = {
  all: ['admin-users'] as const,
  list: (params?: AdminUserFilterParams) =>
    [...adminUserKeys.all, 'list', params ?? {}] as const,
}

export function useAdminUsersQuery(params?: AdminUserFilterParams) {
  const isAdmin = useAuthStore(
    (state) => state.isAuthenticated && state.user?.role === 'admin',
  )

  return useQuery({
    queryKey: adminUserKeys.list(params),
    queryFn: () => adminRepository.getUsers(params),
    enabled: isAdmin,
  })
}

export function useCreateAdminUserMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreateAdminUserPayload) =>
      adminRepository.createUser(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminUserKeys.all })
    },
  })
}

export function useUpdateAdminUserMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string
      payload: UpdateAdminUserPayload
    }) => adminRepository.updateUser(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminUserKeys.all })
    },
  })
}

export function useDeleteAdminUserMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => adminRepository.deleteUser(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminUserKeys.all })
    },
  })
}
