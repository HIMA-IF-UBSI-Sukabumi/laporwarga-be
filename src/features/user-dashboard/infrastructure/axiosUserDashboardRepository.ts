import type { Report } from '@/features/reports/domain/report.types'
import type {
  UserDashboardRepository,
  UserReportFilterParams,
} from '@/features/user-dashboard/domain/userDashboardRepository'
import {
  ApiError,
  axiosClient,
  unwrapApiData,
  unwrapPaginatedList,
} from '@/shared/api/axiosClient'
import type { PaginatedResponse } from '@/shared/types/common'

export const axiosUserDashboardRepository: UserDashboardRepository = {
  async getMyReports(
    params?: UserReportFilterParams,
  ): Promise<PaginatedResponse<Report>> {
    const page = params?.page ?? 1
    const limit = params?.limit ?? 10
    const query: Record<string, string | number> = { page, limit }
    if (params?.search?.trim()) query.search = params.search.trim()
    if (params?.status && params.status !== 'all') query.status = params.status

    const response = await axiosClient.get<
      Report[] | PaginatedResponse<Report>
    >('/reports/my', { params: query })
    return unwrapPaginatedList(response.data, page, limit)
  },

  async getMyReportById(id: string): Promise<Report | null> {
    try {
      const response = await axiosClient.get<Report | { data: Report }>(
        `/reports/my/${id}`,
      )
      return unwrapApiData(response.data)
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return null
      throw error
    }
  },
}
