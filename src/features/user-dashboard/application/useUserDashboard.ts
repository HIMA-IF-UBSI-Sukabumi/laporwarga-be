import { useQuery } from '@tanstack/react-query'
import {
  DUMMY_CURRENT_USER,
  getDummyReportsForUser,
} from '@/features/user-dashboard/infrastructure/dummyUserDashboardData'

export const userDashboardKeys = {
  all: ['user-dashboard'] as const,
  reports: (userId: string) =>
    [...userDashboardKeys.all, 'reports', userId] as const,
}

export function useUserDashboardReports(userId = DUMMY_CURRENT_USER.id) {
  return useQuery({
    queryKey: userDashboardKeys.reports(userId),
    queryFn: async () => getDummyReportsForUser(userId),
  })
}
