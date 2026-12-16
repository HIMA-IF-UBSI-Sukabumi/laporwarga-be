import { useQuery } from '@tanstack/react-query'
import { useAuthStore } from '@/features/auth/application/authStore'
import type { Report } from '@/features/reports/domain/report.types'
import { DUMMY_CURRENT_USER } from '@/features/user-dashboard/infrastructure/dummyUserDashboardData'
import { axiosClient, unwrapApiList } from '@/shared/api/axiosClient'

export const userDashboardKeys = {
  all: ['user-dashboard'] as const,
  reports: (userId: string) =>
    [...userDashboardKeys.all, 'reports', userId] as const,
}

async function fetchMyReports(): Promise<Report[]> {
  const response = await axiosClient.get<Report[] | { data: Report[] }>(
    '/reports/my',
    { params: { limit: 100 } },
  )
  return unwrapApiList(response.data)
}


export function useUserDashboardReports(userId = DUMMY_CURRENT_USER.id) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  
  return useQuery({
    queryKey: userDashboardKeys.reports(userId),
    queryFn: fetchMyReports,
    enabled: isAuthenticated,
  })
}
