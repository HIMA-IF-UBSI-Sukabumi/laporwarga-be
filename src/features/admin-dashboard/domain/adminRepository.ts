import type {
  AdminCategory,
  ApplyModerationInput,
  CategoryMutationPayload,
} from '@/features/admin-dashboard/domain/adminDashboard.types'

export interface AdminRepository {
  moderateReport(input: ApplyModerationInput): Promise<void>
  createCategory(payload: CategoryMutationPayload): Promise<AdminCategory>
  updateCategory(
    categoryId: string,
    payload: CategoryMutationPayload,
  ): Promise<AdminCategory>
  deleteCategory(categoryId: string): Promise<void>
}
