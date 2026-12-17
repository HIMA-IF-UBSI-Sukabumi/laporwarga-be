import type {
  CreateReportPayload,
  Report,
  ReportFilterParams,
} from '@/features/reports/domain/report.types'
import type { ReportRepository } from '@/features/reports/domain/reportRepository'
import {
  ApiError,
  axiosClient,
  unwrapApiData,
  unwrapPaginatedList,
} from '@/shared/api/axiosClient'
import type { PaginatedResponse } from '@/shared/types/common'

export const axiosReportRepository: ReportRepository = {
  async getPublicReports(
    params?: ReportFilterParams,
  ): Promise<PaginatedResponse<Report>> {
    const page = params?.page ?? 1
    const limit = params?.limit ?? 10
    const query: Record<string, string | number> = { page, limit }
    if (params?.search?.trim()) query.search = params.search.trim()
    if (params?.category && params.category !== 'all') {
      query.category = params.category
    }
    if (params?.status && params.status !== 'all') {
      query.status = params.status
    }
    if (params?.area && params.area !== 'all') query.area = params.area

    const response = await axiosClient.get<
      Report[] | PaginatedResponse<Report>
    >('/reports', { params: query })
    return unwrapPaginatedList(response.data, page, limit)
  },

  async getReportById(id: string): Promise<Report | null> {
    try {
      const response = await axiosClient.get<Report | { data: Report }>(
        `/reports/${id}`,
      )
      return unwrapApiData(response.data)
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return null
      throw error
    }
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
