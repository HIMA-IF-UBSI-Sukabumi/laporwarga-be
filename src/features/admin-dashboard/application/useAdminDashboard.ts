import { useMutation,  useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { useAuthStore } from '@/features/auth/application/authStore'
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
import { axiosClient, unwrapApiList } from '@/shared/api/axiosClient'
import { fetchCategories } from '@/shared/api/categories'
import { REPORT_STATUS } from '@/shared/config/designTokens'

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
  counts: {
    total: number
    pending: number
    processing: number
    resolved: number
    rejected: number
  }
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

async function fetchAdminReports() {
  const response = await axiosClient.get<ApiAdminReportsResponse>(
    '/admin/reports',
    { params: { limit: 100 } },
  )
  return {
    reports: response.data.data.map(toAdminReportItem),
    counts: response.data.counts,
  }
}

async function fetchAdminActivities(): Promise<AdminActivityLog[]> {
  const response = await axiosClient.get<
    AdminActivityLog[] | { data: AdminActivityLog[] }
  >('/admin/activities', { params: { limit: 50 } })
  return unwrapApiList(response.data)
}

async function fetchAdminCategories(): Promise<AdminCategory[]> {
  const categories = await fetchCategories()
  return categories.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description,
    hint: c.hint,
  }))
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

  const reportsQuery = useQuery({
    queryKey: ['admin-reports'],
    queryFn: fetchAdminReports,
    enabled: isAdmin,
  })
  const activitiesQuery = useQuery({
    queryKey: ['admin-activities'],
    queryFn: fetchAdminActivities,
    enabled: isAdmin,
  })
  const categoriesQuery = useQuery({
    queryKey: ['categories', 'admin'],
    queryFn: fetchAdminCategories,
    enabled: isAdmin,
  })

  const [reports, setReports] = useState<AdminReportItem[]>([])
  const [categories, setCategories] = useState<AdminCategory[]>([])
  const [activities, setActivities] = useState<AdminActivityLog[]>([])

  const [syncedReports, setSyncedReports] = useState(reportsQuery.data)
  if (reportsQuery.data !== syncedReports) {
    setSyncedReports(reportsQuery.data)
    if (reportsQuery.data) setReports(reportsQuery.data.reports)
  }
  const [syncedActivities, setSyncedActivities] = useState(
    activitiesQuery.data,
  )
  if (activitiesQuery.data !== syncedActivities) {
    setSyncedActivities(activitiesQuery.data)
    if (activitiesQuery.data) setActivities(activitiesQuery.data)
  }
  const [syncedCategories, setSyncedCategories] = useState(
    categoriesQuery.data,
  )
  if (categoriesQuery.data !== syncedCategories) {
    setSyncedCategories(categoriesQuery.data)
    if (categoriesQuery.data) setCategories(categoriesQuery.data)
  }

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
