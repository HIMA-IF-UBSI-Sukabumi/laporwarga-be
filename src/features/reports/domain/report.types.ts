import type { PaginationParams, ReportStatus } from '@/shared/types/common'

export interface ReportTimelineEntry {
  time: string
  note: string
}

export interface ReportTimelineMap {
  menunggu_verifikasi?: ReportTimelineEntry | null
  diverifikasi?: ReportTimelineEntry | null
  sedang_diproses?: ReportTimelineEntry | null
  selesai?: ReportTimelineEntry | null
  ditolak?: ReportTimelineEntry | null
}

export interface ReportAdminResponse {
  responder: string
  updatedAt: string
  message: string
}

export interface Report {
  id: string
  ownerId?: string
  code: string
  reportNumber: string
  isPublicModerated?: boolean
  title: string
  category: string
  categorySlug: string
  area: string
  location: string
  date: string
  reportedAt: string
  status: ReportStatus
  photo: string
  photoAlt: string
  summary?: string
  description: string
  adminResponse: ReportAdminResponse | null
  rejectionReason: string | null
  timeline: ReportTimelineMap
}

export interface ReportCategoryOption {
  value: string
  label: string
  hint: string
}

export interface CreateReportFormValues {
  title: string
  category: string
  description: string
  address: string
  latitude: string
  longitude: string
  agreed: boolean
}

export interface CreateReportPayload extends CreateReportFormValues {
  photoFile: File
}

export interface CreateReportValidationErrors {
  title?: string
  category?: string
  description?: string
  photo?: string
  address?: string
  coordinates?: string
  agreed?: string
}

export interface ReportFilterParams extends PaginationParams {
  search?: string
  category?: string
  status?: string
  area?: string
}

export interface ReportCategorySummary {
  id: string
  name: string
  description: string
  count: number
}

export interface PublicCategoryMeta {
  id: string
  name: string
  description: string
  iconType: 'road' | 'lamp' | 'drainage' | 'trash' | 'facility'
}
