import type { ReportRepository } from '@/features/reports/domain/reportRepository'
import { axiosReportRepository } from '@/features/reports/infrastructure/axiosReportRepository'

export const reportRepository: ReportRepository = axiosReportRepository
