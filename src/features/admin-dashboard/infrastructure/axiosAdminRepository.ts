import type {
  AdminActivityLog,
  AdminCategory,
  AdminReportCounts,
  AdminReportDetail,
  AdminReportFilterParams,
  AdminReportItem,
  ApplyModerationInput,
  CategoryMutationPayload,
} from '@/features/admin-dashboard/domain/adminDashboard.types'
import type {
  AdminReportsData,
  AdminRepository,
} from '@/features/admin-dashboard/domain/adminRepository'
import type {
  AdminUserFilterParams,
  CreateAdminUserPayload,
  PublicUser,
  UpdateAdminUserPayload,
} from '@/features/admin-dashboard/domain/adminUser.types'
import {
  ApiError,
  axiosClient,
  unwrapApiData,
  unwrapApiList,
  unwrapPaginatedList,
} from '@/shared/api/axiosClient'
import type { PaginatedResponse, PaginationMeta } from '@/shared/types/common'

interface ApiAdminReport {
  id: string
  reportNumber: string
  title: string
  category: string
  categorySlug: string
  reporterName: string
  reporterEmail: string
  date: string
  reportedAt: string
  location: string
  coordinates: { latitude: number | null; longitude: number | null }
  status: AdminReportItem['status']
  photo: string
  photoAlt: string
  description: string
  adminResponse: { message: string } | null
  rejectionReason: string | null
}

interface ApiAdminReportsResponse {
  data: ApiAdminReport[]
  counts: AdminReportCounts
  meta?: PaginationMeta
}

function toAdminReportItem(report: ApiAdminReport): AdminReportItem {
  const { latitude, longitude } = report.coordinates
  return {
    id: report.id,
    reportNumber: report.reportNumber,
    title: report.title,
    category: report.category,
    categorySlug: report.categorySlug,
    reporterName: report.reporterName,
    reporterEmail: report.reporterEmail,
    date: report.date,
    reportedAt: report.reportedAt,
    location: report.location,
    coordinates:
      latitude !== null && longitude !== null
        ? `${latitude}, ${longitude}`
        : '-',
    status: report.status,
    photo: report.photo,
    photoAlt: report.photoAlt,
    description: report.description,
    adminNote: report.adminResponse?.message ?? '',
    rejectionReason: report.rejectionReason ?? '',
  }
}

export const axiosAdminRepository: AdminRepository = {
  async getReports(params?: AdminReportFilterParams): Promise<AdminReportsData> {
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

    const response = await axiosClient.get<ApiAdminReportsResponse>(
      '/admin/reports',
      { params: query },
    )
    const reports = response.data.data.map(toAdminReportItem)
    const { meta } = unwrapPaginatedList(
      { data: reports, meta: response.data.meta },
      page,
      limit,
    )
    return {
      reports,
      counts: response.data.counts,
      meta,
    }
  },

  async getReportById(id: string): Promise<AdminReportDetail | null> {
    try {
      const response = await axiosClient.get<
        AdminReportDetail | { data: AdminReportDetail }
      >(`/admin/reports/${id}`)
      return unwrapApiData(response.data)
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return null
      throw error
    }
  },

  async getActivities(): Promise<AdminActivityLog[]> {
    const response = await axiosClient.get<
      AdminActivityLog[] | { data: AdminActivityLog[] }
    >('/admin/activities', { params: { limit: 50 } })
    return unwrapApiList(response.data)
  },

  async moderateReport({
    reportId,
    nextStatus,
    adminNote,
    rejectionReason,
  }: ApplyModerationInput): Promise<void> {
    const trimmedNote = adminNote.trim()
    const trimmedReason = rejectionReason.trim()

    const body: Record<string, string> = {
      nextStatus,
    }

    if (trimmedNote) {
      body.adminNote = trimmedNote
    }

    if (nextStatus === 'ditolak' && trimmedReason) {
      body.rejectionReason = trimmedReason
    }

    await axiosClient.patch(`/admin/reports/${reportId}/moderate`, body)
  },

  async createCategory(
    payload: CategoryMutationPayload,
  ): Promise<AdminCategory> {
    const response = await axiosClient.post<
      AdminCategory | { data: AdminCategory }
    >('/categories', payload)
    return unwrapApiData(response.data)
  },

  async updateCategory(
    categoryId: string,
    payload: CategoryMutationPayload,
  ): Promise<AdminCategory> {
    const response = await axiosClient.patch<
      AdminCategory | { data: AdminCategory }
    >(`/categories/${categoryId}`, payload)
    return unwrapApiData(response.data)
  },

  async deleteCategory(categoryId: string): Promise<void> {
    await axiosClient.delete(`/categories/${categoryId}`)
  },

  async getUsers(
    params?: AdminUserFilterParams,
  ): Promise<PaginatedResponse<PublicUser>> {
    const page = params?.page ?? 1
    const limit = params?.limit ?? 10
    const query: Record<string, string | number> = { page, limit }
    if (params?.search?.trim()) {
      query.search = params.search.trim()
    }

    const response = await axiosClient.get<PaginatedResponse<PublicUser>>(
      '/users',
      { params: query },
    )
    return response.data
  },

  async getUserByEmail(email: string): Promise<PublicUser> {
    const response = await axiosClient.get<PublicUser | { data: PublicUser }>(
      `/users/email/${encodeURIComponent(email.trim().toLowerCase())}`,
    )
    return unwrapApiData(response.data)
  },

  async getUsersByFullName(fullName: string): Promise<PublicUser[]> {
    const response = await axiosClient.get<
      PublicUser[] | { data: PublicUser[] }
    >(`/users/full-name/${encodeURIComponent(fullName.trim())}`)
    return unwrapApiList(response.data)
  },

  async createUser(payload: CreateAdminUserPayload): Promise<PublicUser> {
    const response = await axiosClient.post<PublicUser | { data: PublicUser }>(
      '/users',
      payload,
    )
    return unwrapApiData(response.data)
  },

  async updateUser(
    id: string,
    payload: UpdateAdminUserPayload,
  ): Promise<PublicUser> {
    const response = await axiosClient.put<PublicUser | { data: PublicUser }>(
      `/users/${id}`,
      payload,
    )
    return unwrapApiData(response.data)
  },

  async deleteUser(id: string): Promise<void> {
    await axiosClient.delete(`/users/${id}`)
  },
}
