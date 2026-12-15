import type {
  AdminCategory,
  ApplyModerationInput,
  CategoryMutationPayload,
} from '@/features/admin-dashboard/domain/adminDashboard.types'
import type { AdminRepository } from '@/features/admin-dashboard/domain/adminRepository'
import { axiosClient, unwrapApiData } from '@/shared/api/axiosClient'

export const axiosAdminRepository: AdminRepository = {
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
}
