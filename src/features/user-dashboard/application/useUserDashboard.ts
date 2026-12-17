import { useQuery } from '@tanstack/react-query'
import { useAuthStore } from '@/features/auth/application/authStore'
import type { UserReportFilterParams } from '@/features/user-dashboard/domain/userDashboardRepository'
import { userDashboardRepository } from '@/features/user-dashboard/infrastructure/userDashboardRepositoryProvider'

export const userDashboardKeys = {
  all: ['user-dashboard'] as const,
  reports: (userId: string, params?: UserReportFilterParams) =>
    [...userDashboardKeys.all, 'reports', userId, params ?? {}] as const,
  detail: (userId: string, reportId: string) =>
    [...userDashboardKeys.all, 'detail', userId, reportId] as const,
}

export function useUserDashboardReports(
  params?: UserReportFilterParams,
  userId?: string,
) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const storeUserId = useAuthStore((state) => state.user?.email ?? 'me')
  const effectiveUserId = userId ?? storeUserId

  return useQuery({
    queryKey: userDashboardKeys.reports(effectiveUserId, params),
    queryFn: () => userDashboardRepository.getMyReports(params),
    enabled: isAuthenticated,
  })
}

export function useUserReportDetail(reportId?: string) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const storeUserId = useAuthStore((state) => state.user?.email ?? 'me')

  return useQuery({
    queryKey: userDashboardKeys.detail(storeUserId, reportId ?? ''),
    queryFn: () => userDashboardRepository.getMyReportById(reportId ?? ''),
    enabled: isAuthenticated && Boolean(reportId),
  })
}
