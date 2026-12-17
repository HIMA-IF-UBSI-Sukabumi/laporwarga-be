import type { UserDashboardRepository } from '@/features/user-dashboard/domain/userDashboardRepository'
import { axiosUserDashboardRepository } from '@/features/user-dashboard/infrastructure/axiosUserDashboardRepository'

export const userDashboardRepository: UserDashboardRepository =
  axiosUserDashboardRepository
