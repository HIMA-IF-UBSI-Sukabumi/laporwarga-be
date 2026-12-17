import type {
  CreateReportPayload,
  Report,
  ReportFilterParams,
} from '@/features/reports/domain/report.types'
import type { PaginatedResponse } from '@/shared/types/common'

export interface ReportRepository {
  getPublicReports(
    params?: ReportFilterParams,
  ): Promise<PaginatedResponse<Report>>
  getReportById(id: string): Promise<Report | null>
  createReport(payload: CreateReportPayload): Promise<Report>
}
