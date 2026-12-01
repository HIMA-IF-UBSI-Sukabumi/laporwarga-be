import type {
  CreateReportPayload,
  Report,
  ReportFilterParams,
} from '@/features/reports/domain/report.types'

export interface ReportRepository {
  getPublicReports(params?: ReportFilterParams): Promise<Report[]>
  getReportById(id: string): Promise<Report | null>
  createReport(payload: CreateReportPayload): Promise<Report>
}
