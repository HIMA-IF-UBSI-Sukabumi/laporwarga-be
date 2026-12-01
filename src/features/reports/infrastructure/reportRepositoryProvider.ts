import type { ReportRepository } from '@/features/reports/domain/reportRepository'
import { dummyReportRepository } from '@/features/reports/infrastructure/dummyReportRepository'
// Saat backend API sudah siap, ganti dummyReportRepository -> axiosReportRepository
// import { axiosReportRepository } from '@/features/reports/infrastructure/axiosReportRepository'

export const reportRepository: ReportRepository = dummyReportRepository
