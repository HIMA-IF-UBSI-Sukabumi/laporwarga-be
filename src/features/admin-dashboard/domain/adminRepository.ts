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
  AdminUserFilterParams,
  CreateAdminUserPayload,
  PublicUser,
  UpdateAdminUserPayload,
} from '@/features/admin-dashboard/domain/adminUser.types'
import type { PaginatedResponse, PaginationMeta } from '@/shared/types/common'

export interface AdminReportsData {
  reports: AdminReportItem[]
  counts: AdminReportCounts
  meta: PaginationMeta
}

export interface AdminRepository {
  getReports(params?: AdminReportFilterParams): Promise<AdminReportsData>
  getReportById(id: string): Promise<AdminReportDetail | null>
  getActivities(): Promise<AdminActivityLog[]>
  moderateReport(input: ApplyModerationInput): Promise<void>
  createCategory(payload: CategoryMutationPayload): Promise<AdminCategory>
  updateCategory(
    categoryId: string,
    payload: CategoryMutationPayload,
  ): Promise<AdminCategory>
  deleteCategory(categoryId: string): Promise<void>
  getUsers(params?: AdminUserFilterParams): Promise<PaginatedResponse<PublicUser>>
  getUserByEmail(email: string): Promise<PublicUser>
  getUsersByFullName(fullName: string): Promise<PublicUser[]>
  createUser(payload: CreateAdminUserPayload): Promise<PublicUser>
  updateUser(id: string, payload: UpdateAdminUserPayload): Promise<PublicUser>
  deleteUser(id: string): Promise<void>
}
