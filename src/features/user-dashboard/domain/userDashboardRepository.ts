import type { Report } from '@/features/reports/domain/report.types'
import type { PaginatedResponse, PaginationParams } from '@/shared/types/common'

export interface UserReportFilterParams extends PaginationParams {
  search?: string
  status?: string
}

export interface UserDashboardRepository {
  getMyReports(
    params?: UserReportFilterParams,
  ): Promise<PaginatedResponse<Report>>
  getMyReportById(id: string): Promise<Report | null>
}
