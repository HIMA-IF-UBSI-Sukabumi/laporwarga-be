import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { useAuthStore } from '@/features/auth/application/authStore'
import type {
  AdminCategory,
  AdminOutletContext,
  AdminReportCounts,
  AdminReportFilterParams,
  AdminReportItem,
  ApplyModerationInput,
  CategoryMutationPayload,
} from '@/features/admin-dashboard/domain/adminDashboard.types'
import { adminRepository } from '@/features/admin-dashboard/infrastructure/adminRepositoryProvider'
import { categoryKeys, useCategoriesQuery } from '@/shared/api/categories'
import { REPORT_STATUS } from '@/shared/config/designTokens'

const EMPTY_REPORTS: AdminReportItem[] = []
const EMPTY_ACTIVITIES: AdminOutletContext['activities'] = []
const EMPTY_CATEGORIES: AdminCategory[] = []

export const adminKeys = {
  reports: ['admin-reports'] as const,
  reportsList: (params?: AdminReportFilterParams) =>
    [...adminKeys.reports, 'list', params ?? {}] as const,
  reportDetail: (id: string) => [...adminKeys.reports, 'detail', id] as const,
  activities: ['admin-activities'] as const,
}

export function useAdminReportsQuery(params?: AdminReportFilterParams) {
  const isAdmin = useAuthStore(
    (state) => state.isAuthenticated && state.user?.role === 'admin',
  )

  return useQuery({
    queryKey: adminKeys.reportsList(params),
    queryFn: () => adminRepository.getReports(params),
    enabled: isAdmin,
  })
}

export function useAdminReportDetail(reportId?: string) {
  const isAdmin = useAuthStore(
    (state) => state.isAuthenticated && state.user?.role === 'admin',
  )

  return useQuery({
    queryKey: adminKeys.reportDetail(reportId ?? ''),
    queryFn: () => adminRepository.getReportById(reportId ?? ''),
    enabled: isAdmin && Boolean(reportId),
  })
}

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

  const isAdmin = useAuthStore(
    (state) => state.isAuthenticated && state.user?.role === 'admin',
  )

  const reportsQuery = useAdminReportsQuery({ page: 1, limit: 100 })
  const activitiesQuery = useQuery({
    queryKey: adminKeys.activities,
    queryFn: () => adminRepository.getActivities(),
    enabled: isAdmin,
  })
  const categoriesQuery = useCategoriesQuery(isAdmin)

  const reports = reportsQuery.data?.reports ?? EMPTY_REPORTS
  const activities = activitiesQuery.data ?? EMPTY_ACTIVITIES
  const categories: AdminCategory[] = useMemo(
    () =>
      categoriesQuery.data?.map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        description: c.description,
        hint: c.hint,
      })) ?? EMPTY_CATEGORIES,
    [categoriesQuery.data],
  )

  const [inspectingReportId, setInspectingReportId] = useState<string | null>(
    null,
  )
  const [quickVerifyTarget, setQuickVerifyTarget] =
    useState<AdminReportItem | null>(null)
  const [feedbackBanner, setFeedbackBanner] = useState('')
  const [errorBanner, setErrorBanner] = useState('')

  const serverCounts = reportsQuery.data?.counts
  const counts = useMemo<AdminReportCounts>(
    () =>
      serverCounts ?? {
        total: reports.length,
        pending: reports.filter((r) => r.status === 'menunggu_verifikasi')
          .length,
        processing: reports.filter((r) => r.status === 'sedang_diproses')
          .length,
        resolved: reports.filter((r) => r.status === 'selesai').length,
        rejected: reports.filter((r) => r.status === 'ditolak').length,
      },
    [serverCounts, reports],
  )

  const inspectingReport = useMemo(
    () => reports.find((item) => item.id === inspectingReportId) ?? null,
    [reports, inspectingReportId],
  )

  const moderateReportMutation = useMutation({
    mutationFn: (input: ApplyModerationInput) =>
      adminRepository.moderateReport(input),
    onSuccess: (_data, variables) => {
      const { reportId, nextStatus } = variables
      const targetReport = reports.find((item) => item.id === reportId)

      setErrorBanner('')
      if (targetReport) {
        const statusChanged = targetReport.status !== nextStatus
        const nextLabel = REPORT_STATUS[nextStatus]?.label || nextStatus
        const actionText = statusChanged
          ? nextStatus === 'ditolak'
            ? 'Laporan Ditolak dengan Alasan'
            : `Status diubah menjadi ${nextLabel}`
          : 'Catatan tindak lanjut diperbarui'

        setFeedbackBanner(
          `Berhasil memperbarui #${targetReport.reportNumber}: ${actionText}.`,
        )
      }

      setInspectingReportId(null)
      setQuickVerifyTarget(null)
      void queryClient.invalidateQueries({ queryKey: adminKeys.reports })
      void queryClient.invalidateQueries({ queryKey: adminKeys.activities })
      void queryClient.invalidateQueries({ queryKey: ['reports'] })
      void queryClient.invalidateQueries({ queryKey: ['landing', 'stats'] })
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
      setFeedbackBanner(
        `Kategori "${created.name || variables.name}" berhasil ditambahkan.`,
      )
      void queryClient.invalidateQueries({ queryKey: categoryKeys.all })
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
    onSuccess: (updated, { payload }) => {
      setErrorBanner('')
      setFeedbackBanner(
        `Kategori "${updated.name || payload.name}" berhasil diperbarui.`,
      )
      void queryClient.invalidateQueries({ queryKey: categoryKeys.all })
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
      if (target) {
        setFeedbackBanner(`Kategori "${target.name}" berhasil dihapus.`)
      }
      void queryClient.invalidateQueries({ queryKey: categoryKeys.all })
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
