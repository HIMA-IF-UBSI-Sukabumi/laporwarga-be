import type {
  CreateReportPayload,
  Report,
  ReportFilterParams,
} from '@/features/reports/domain/report.types'
import type { ReportRepository } from '@/features/reports/domain/reportRepository'
import {
  DUMMY_ALL_REPORTS,
  DUMMY_PUBLIC_REPORTS,
} from '@/features/reports/infrastructure/dummyReportsData'
import { DUMMY_CURRENT_USER_REPORTS } from '@/features/user-dashboard/infrastructure/dummyUserDashboardData'
import reportFasumImg from '@/assets/report-fasum.svg'

export const dummyReportRepository: ReportRepository = {
  async getPublicReports(params?: ReportFilterParams): Promise<Report[]> {
    const query = (params?.search ?? '').trim().toLowerCase()
    const category = params?.category ?? 'all'
    const status = params?.status ?? 'all'
    const area = params?.area ?? 'all'

    return DUMMY_PUBLIC_REPORTS.filter((report) => {
      const matchesSearch =
        !query ||
        report.title.toLowerCase().includes(query) ||
        report.location.toLowerCase().includes(query) ||
        report.category.toLowerCase().includes(query) ||
        (report.summary ?? '').toLowerCase().includes(query)

      const matchesCategory =
        category === 'all' || report.categorySlug === category
      const matchesStatus = status === 'all' || report.status === status
      const matchesArea = area === 'all' || report.area === area

      return matchesSearch && matchesCategory && matchesStatus && matchesArea
    })
  },

  async getReportById(id: string): Promise<Report | null> {
    return (
      DUMMY_ALL_REPORTS.find((report) => report.id === id) ??
      DUMMY_CURRENT_USER_REPORTS.find((report) => report.id === id) ??
      null
    )
  },

  async createReport(payload: CreateReportPayload): Promise<Report> {
    // Simulasi latency pengiriman formulir sebelum koneksi API backend aktif
    await new Promise((resolve) => window.setTimeout(resolve, 450))

    const nowLabel = 'Baru saja (Simulasi)'
    return {
      id: `draft-${Date.now()}`,
      code: 'DRAFT-SIMULASI',
      reportNumber: 'LW-SIMULASI-BARU',
      isDummy: true,
      isPublicModerated: false,
      title: payload.title.trim(),
      category: payload.category,
      categorySlug: payload.category,
      area: 'Lokasi Terpilih',
      location: payload.address.trim(),
      date: 'Hari Ini',
      reportedAt: nowLabel,
      status: 'menunggu_verifikasi',
      photo: reportFasumImg,
      photoAlt: payload.title.trim(),
      description: payload.description.trim(),
      adminResponse: null,
      rejectionReason: null,
      timeline: {
        menunggu_verifikasi: {
          time: nowLabel,
          note: 'Laporan simulasi berhasil dibuat dan menunggu verifikasi admin.',
        },
      },
    }
  },
}
