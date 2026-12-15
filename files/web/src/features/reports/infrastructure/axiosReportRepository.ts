import { axiosClient, unwrapApiData } from '@/shared/api/axiosClient'
import type {
  CreateReportPayload,
  Report,
  ReportFilterParams,
} from '@/features/reports/domain/report.types'
import type { ReportRepository } from '@/features/reports/domain/reportRepository'

export const axiosReportRepository: ReportRepository = {
  async getPublicReports(params?: ReportFilterParams): Promise<Report[]> {
    const response = await axiosClient.get<Report[]>('/reports', {
      params,
    })
    return response.data
  },

  async getReportById(id: string): Promise<Report | null> {
    const response = await axiosClient.get<Report>(`/reports/${id}`)
    return unwrapApiData(response.data)
  },

  async createReport(payload: CreateReportPayload): Promise<Report> {
    const formData = new FormData()
    formData.append('title', payload.title.trim())
    formData.append('category', payload.category)
    formData.append('description', payload.description.trim())
    formData.append('address', payload.address.trim())
    formData.append('latitude', payload.latitude.trim())
    formData.append('longitude', payload.longitude.trim())
    formData.append('photo', payload.photoFile)

    const response = await axiosClient.post<Report | { data: Report }>(
      '/reports',
      formData,
    )
    return unwrapApiData(response.data)
  },
}
