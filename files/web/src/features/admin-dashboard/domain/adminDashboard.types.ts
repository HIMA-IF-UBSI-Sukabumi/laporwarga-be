import type { Report } from '@/features/reports/domain/report.types'
import type { PaginationParams, ReportStatus } from '@/shared/types/common'

export interface AdminReportDetail extends Report {
  ownerId: string
  reporterName: string
  reporterEmail: string
  coordinates: {
    latitude: number | null
    longitude: number | null
  }
}

export type AdminView =
  | 'dashboard'
  | 'all'
  | 'pending'
  | 'processing'
  | 'resolved'
  | 'categories'
  | 'settings'

export interface AdminProfile {
  name: string
  initials: string
  roleLabel: string
  unit: string
}

export interface AdminCategory {
  id: string
  name: string
  slug?: string
  description: string
  hint?: string
}

export interface CategoryMutationPayload {
  name: string
  slug: string
  description: string
  hint: string
}

export interface AdminReportItem {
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
  coordinates: string
  status: ReportStatus
  photo: string
  photoAlt: string
  description: string
  adminNote: string
  rejectionReason: string
}

export interface AdminActivityLog {
  id: string
  reportId: string
  reportNumber: string
  actionLabel: string
  note: string
  timestamp: string
  badgeStatus: ReportStatus
}

export interface AdminReportCounts {
  total: number
  pending: number
  processing: number
  resolved: number
  rejected: number
}

export interface ApplyModerationInput {
  reportId: string
  nextStatus: ReportStatus
  adminNote: string
  rejectionReason: string
}

export interface AdminReportFilterParams extends PaginationParams {
  search?: string
  category?: string
  status?: string
}

export interface AdminOutletContext {
  reports: AdminReportItem[]
  categories: AdminCategory[]
  activities: AdminActivityLog[]
  counts: AdminReportCounts
  isMutatingCategory: boolean
  onInspectReport: (report: AdminReportItem) => void
  onSelectReportId: (reportId: string) => void
  onQuickVerifyRequest: (report: AdminReportItem) => void
  onAddCategory: (input: {
    name: string
    description: string
    hint?: string
  }) => Promise<void>
  onUpdateCategory: (
    categoryId: string,
    input: { name: string; description: string; hint?: string },
  ) => Promise<void>
  onDeleteCategory: (categoryId: string) => Promise<void>
}
