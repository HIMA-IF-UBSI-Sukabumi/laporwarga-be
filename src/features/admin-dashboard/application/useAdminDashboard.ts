import { useMemo, useState } from 'react'
import type {
  AdminActivityLog,
  AdminCategory,
  AdminOutletContext,
  AdminReportCounts,
  AdminReportItem,
  ApplyModerationInput,
} from '@/features/admin-dashboard/domain/adminDashboard.types'
import {
  INITIAL_ADMIN_ACTIVITIES,
  INITIAL_ADMIN_CATEGORIES,
  INITIAL_ADMIN_REPORTS,
} from '@/features/admin-dashboard/infrastructure/dummyAdminData'
import { REPORT_STATUS } from '@/shared/config/designTokens'

export function useAdminDashboardState() {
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

  const handleApplyModeration = ({
    reportId,
    nextStatus,
    adminNote,
    rejectionReason,
  }: ApplyModerationInput) => {
    const targetReport = reports.find((item) => item.id === reportId)
    if (!targetReport) return

    const nowFormatted = new Date().toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })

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
    setInspectingReportId(null)
    setQuickVerifyTarget(null)
    setFeedbackBanner(
      `Berhasil memperbarui #${targetReport.reportNumber}: ${actionText} (Simulasi Memori UI).`,
    )
  }

  const handleAddCategory = ({
    name,
    description,
  }: {
    name: string
    description: string
  }) => {
    const slug = name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')

    const nextCategory: AdminCategory = {
      id: slug || `kategori-${Date.now()}`,
      name: name.trim(),
      description: description.trim(),
    }

    setCategories((prev) => [...prev, nextCategory])
    setFeedbackBanner(
      `Kategori "${nextCategory.name}" berhasil ditambahkan pada sesi simulasi UI.`,
    )
  }

  const handleDeleteCategory = (categoryId: string) => {
    const target = categories.find((c) => c.id === categoryId)
    setCategories((prev) => prev.filter((c) => c.id !== categoryId))
    if (target) {
      setFeedbackBanner(
        `Kategori "${target.name}" dihapus dari sesi simulasi UI.`,
      )
    }
  }

  const outletContextValue: AdminOutletContext = {
    reports,
    categories,
    activities,
    counts,
    onInspectReport: (report) => setInspectingReportId(report.id),
    onSelectReportId: (reportId) => setInspectingReportId(reportId),
    onQuickVerifyRequest: (report) => setQuickVerifyTarget(report),
    onAddCategory: handleAddCategory,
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
    handleApplyModeration,
    outletContextValue,
  }
}
