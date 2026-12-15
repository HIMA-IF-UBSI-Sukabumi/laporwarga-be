import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import type {
  AdminActivityLog,
  AdminCategory,
  AdminOutletContext,
  AdminReportCounts,
  AdminReportItem,
  ApplyModerationInput,
  CategoryMutationPayload,
} from '@/features/admin-dashboard/domain/adminDashboard.types'
import { adminRepository } from '@/features/admin-dashboard/infrastructure/adminRepositoryProvider'
import {
  INITIAL_ADMIN_ACTIVITIES,
  INITIAL_ADMIN_CATEGORIES,
  INITIAL_ADMIN_REPORTS,
} from '@/features/admin-dashboard/infrastructure/dummyAdminData'
import { REPORT_STATUS } from '@/shared/config/designTokens'

function slugifyCategoryName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

function buildCategoryPayload(input: {
  name: string
  description: string
  hint?: string
}): CategoryMutationPayload {
  const name = input.name.trim()
  const description = input.description.trim()
  const hint =
    input.hint?.trim() ||
    `Sertakan foto bukti dan lokasi jelas untuk laporan ${name}.`

  return {
    name,
    slug: slugifyCategoryName(name) || `kategori-${Date.now()}`,
    description,
    hint,
  }
}

export function useAdminDashboardState() {
  const queryClient = useQueryClient()

  const [reports, setReports] = useState<AdminReportItem[]>(
    INITIAL_ADMIN_REPORTS,
  )
  const [categories, setCategories] = useState<AdminCategory[]>(
    INITIAL_ADMIN_CATEGORIES,
  )
  const [activities, setActivities] = useState<AdminActivityLog[]>(
    INITIAL_ADMIN_ACTIVITIES,
  )

  const [inspectingReportId, setInspectingReportId] = useState<string | null>(
    null,
  )
  const [quickVerifyTarget, setQuickVerifyTarget] =
    useState<AdminReportItem | null>(null)
  const [feedbackBanner, setFeedbackBanner] = useState('')
  const [errorBanner, setErrorBanner] = useState('')

  const counts = useMemo<AdminReportCounts>(
    () => ({
      total: reports.length,
      pending: reports.filter((r) => r.status === 'menunggu_verifikasi').length,
      processing: reports.filter((r) => r.status === 'sedang_diproses').length,
      resolved: reports.filter((r) => r.status === 'selesai').length,
      rejected: reports.filter((r) => r.status === 'ditolak').length,
    }),
    [reports],
  )

  const inspectingReport = useMemo(
    () => reports.find((item) => item.id === inspectingReportId) ?? null,
    [reports, inspectingReportId],
  )

  const moderateReportMutation = useMutation({
    mutationFn: (input: ApplyModerationInput) =>
      adminRepository.moderateReport(input),
    onSuccess: (_data, variables) => {
      const { reportId, nextStatus, adminNote, rejectionReason } = variables
      const targetReport = reports.find((item) => item.id === reportId)

      setErrorBanner('')
      setReports((prev) =>
        prev.map((item) => {
          if (item.id !== reportId) return item
          return {
            ...item,
            status: nextStatus,
            adminNote: adminNote !== undefined ? adminNote : item.adminNote,
            rejectionReason: nextStatus === 'ditolak' ? rejectionReason : '',
          }
        }),
      )

      if (targetReport) {
        const nowFormatted = new Date().toLocaleString('id-ID', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })
        const statusChanged = targetReport.status !== nextStatus
        const nextLabel = REPORT_STATUS[nextStatus]?.label || nextStatus
        const actionText = statusChanged
          ? nextStatus === 'ditolak'
            ? 'Laporan Ditolak dengan Alasan'
            : `Status diubah menjadi ${nextLabel}`
          : 'Catatan tindak lanjut diperbarui'

        const newActivity: AdminActivityLog = {
          id: `act-${Date.now()}`,
          reportId: targetReport.id,
          reportNumber: targetReport.reportNumber,
          actionLabel: actionText,
          note:
            nextStatus === 'ditolak'
              ? rejectionReason
              : adminNote || `Pembaruan status ke ${nextLabel}.`,
          timestamp: `${nowFormatted} WIB`,
          badgeStatus: nextStatus,
        }

        setActivities((prev) => [newActivity, ...prev])
        setFeedbackBanner(
          `Berhasil memperbarui #${targetReport.reportNumber}: ${actionText}.`,
        )
      }

      setInspectingReportId(null)
      setQuickVerifyTarget(null)
      void queryClient.invalidateQueries({ queryKey: ['admin-reports'] })
      void queryClient.invalidateQueries({ queryKey: ['admin-activities'] })
      void queryClient.invalidateQueries({ queryKey: ['reports'] })
    },
    onError: (error) => {
      setFeedbackBanner('')
      setErrorBanner(
        error instanceof Error
          ? error.message
          : 'Gagal memperbarui status laporan. Silakan coba kembali.',
      )
    },
  })

  const createCategoryMutation = useMutation({
    mutationFn: (payload: CategoryMutationPayload) =>
      adminRepository.createCategory(payload),
    onSuccess: (created, variables) => {
      setErrorBanner('')
      const nextCategory: AdminCategory = {
        id: created.id || variables.slug,
        name: created.name || variables.name,
        slug: created.slug || variables.slug,
        description: created.description || variables.description,
        hint: created.hint || variables.hint,
      }
      setCategories((prev) => [...prev, nextCategory])
      setFeedbackBanner(
        `Kategori "${nextCategory.name}" berhasil ditambahkan.`,
      )
      void queryClient.invalidateQueries({ queryKey: ['categories'] })
    },
    onError: (error) => {
      setFeedbackBanner('')
      setErrorBanner(
        error instanceof Error
          ? error.message
          : 'Gagal menambahkan kategori. Silakan coba kembali.',
      )
    },
  })

  const updateCategoryMutation = useMutation({
    mutationFn: ({
      categoryId,
      payload,
    }: {
      categoryId: string
      payload: CategoryMutationPayload
    }) => adminRepository.updateCategory(categoryId, payload),
    onSuccess: (updated, { categoryId, payload }) => {
      setErrorBanner('')
      setCategories((prev) =>
        prev.map((cat) =>
          cat.id === categoryId
            ? {
                ...cat,
                name: updated.name || payload.name,
                slug: updated.slug || payload.slug,
                description: updated.description || payload.description,
                hint: updated.hint || payload.hint,
              }
            : cat,
        ),
      )
      setFeedbackBanner(
        `Kategori "${updated.name || payload.name}" berhasil diperbarui.`,
      )
      void queryClient.invalidateQueries({ queryKey: ['categories'] })
    },
    onError: (error) => {
      setFeedbackBanner('')
      setErrorBanner(
        error instanceof Error
          ? error.message
          : 'Gagal memperbarui kategori. Silakan coba kembali.',
      )
    },
  })

  const deleteCategoryMutation = useMutation({
    mutationFn: (categoryId: string) =>
      adminRepository.deleteCategory(categoryId),
    onSuccess: (_data, categoryId) => {
      setErrorBanner('')
      const target = categories.find((c) => c.id === categoryId)
      setCategories((prev) => prev.filter((c) => c.id !== categoryId))
      if (target) {
        setFeedbackBanner(`Kategori "${target.name}" berhasil dihapus.`)
      }
      void queryClient.invalidateQueries({ queryKey: ['categories'] })
    },
    onError: (error) => {
      setFeedbackBanner('')
      setErrorBanner(
        error instanceof Error
          ? error.message
          : 'Gagal menghapus kategori. Silakan coba kembali.',
      )
    },
  })

  const handleApplyModeration = (input: ApplyModerationInput) => {
    moderateReportMutation.mutate(input)
  }

  const handleAddCategory = async (input: {
    name: string
    description: string
    hint?: string
  }) => {
    await createCategoryMutation.mutateAsync(buildCategoryPayload(input))
  }

  const handleUpdateCategory = async (
    categoryId: string,
    input: { name: string; description: string; hint?: string },
  ) => {
    await updateCategoryMutation.mutateAsync({
      categoryId,
      payload: buildCategoryPayload(input),
    })
  }

  const handleDeleteCategory = async (categoryId: string) => {
    await deleteCategoryMutation.mutateAsync(categoryId)
  }

  const isMutatingCategory =
    createCategoryMutation.isPending ||
    updateCategoryMutation.isPending ||
    deleteCategoryMutation.isPending

  const outletContextValue: AdminOutletContext = {
    reports,
    categories,
    activities,
    counts,
    isMutatingCategory,
    onInspectReport: (report) => setInspectingReportId(report.id),
    onSelectReportId: (reportId) => setInspectingReportId(reportId),
    onQuickVerifyRequest: (report) => setQuickVerifyTarget(report),
    onAddCategory: handleAddCategory,
    onUpdateCategory: handleUpdateCategory,
    onDeleteCategory: handleDeleteCategory,
  }

  return {
    counts,
    inspectingReport,
    setInspectingReportId,
    quickVerifyTarget,
    setQuickVerifyTarget,
    feedbackBanner,
    setFeedbackBanner,
    errorBanner,
    setErrorBanner,
    handleApplyModeration,
    outletContextValue,
  }
}
