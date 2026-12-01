import { axiosClient } from '@/shared/api/axiosClient'
import type {
  CreateReportPayload,
  Report,
  ReportFilterParams,
} from '@/features/reports/domain/report.types'
import type { ReportRepository } from '@/features/reports/domain/reportRepository'

export const axiosReportRepository: ReportRepository = {
  async getPublicReports(params?: ReportFilterParams): Promise<Report[]> {
    const response = await axiosClient.get<Report[]>('/api/reports', {
      params,
    })
    return response.data
  },

  async getReportById(id: string): Promise<Report | null> {
    const response = await axiosClient.get<Report>(`/api/reports/${id}`)
    return response.data
  },

  async createReport(payload: CreateReportPayload): Promise<Report> {
    const formData = new FormData()
    formData.append('title', payload.title)
    formData.append('category', payload.category)
    formData.append('description', payload.description)
    formData.append('address', payload.address)
    formData.append('latitude', payload.latitude)
    formData.append('longitude', payload.longitude)
    formData.append('photo', payload.photoFile)

    const response = await axiosClient.post<Report>('/api/reports', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return response.data
  },
}
