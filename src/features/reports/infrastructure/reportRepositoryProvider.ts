import type { ReportRepository } from '@/features/reports/domain/reportRepository'
import { axiosReportRepository } from '@/features/reports/infrastructure/axiosReportRepository'
import { dummyReportRepository } from '@/features/reports/infrastructure/dummyReportRepository'

// POST /api/reports sudah terhubung ke backend.
// GET (getPublicReports & getReportById) tetap pakai dummy sampai bagian GET siap.
export const reportRepository: ReportRepository = {
  getPublicReports: dummyReportRepository.getPublicReports,
  getReportById: dummyReportRepository.getReportById,
  createReport: axiosReportRepository.createReport,
}
