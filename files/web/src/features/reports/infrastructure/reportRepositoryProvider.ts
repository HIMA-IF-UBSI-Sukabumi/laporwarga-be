import type { ReportRepository } from '@/features/reports/domain/reportRepository'
import { axiosReportRepository } from '@/features/reports/infrastructure/axiosReportRepository'

// POST /api/reports sudah terhubung ke backend.
// GET (getPublicReports & getReportById) tetap pakai dummy sampai bagian GET siap.
export const reportRepository: ReportRepository = {
  getPublicReports: axiosReportRepository.getPublicReports,
  getReportById: axiosReportRepository.getReportById,
  createReport: axiosReportRepository.createReport,
}
