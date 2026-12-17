import { Link, useOutletContext, useParams } from 'react-router-dom'
import { useAdminReportDetail } from '@/features/admin-dashboard/application/useAdminDashboard'
import type {
  AdminOutletContext,
  AdminReportItem,
} from '@/features/admin-dashboard/domain/adminDashboard.types'
import ReportTimeline from '@/features/reports/presentation/components/ReportTimeline'
import EmptyState from '@/shared/ui/EmptyState'
import ErrorState from '@/shared/ui/ErrorState'
import StatusBadge from '@/shared/ui/StatusBadge'
import { formatDateTime } from '@/shared/utils/dateFormatter'

function AdminReportDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { onInspectReport } = useOutletContext<AdminOutletContext>()
  const {
    data: report,
    isLoading,
    isError,
    refetch,
  } = useAdminReportDetail(id)

  if (isLoading) {
    return (
      <div className="py-16 flex items-center justify-center">
        <div className="flex items-center gap-3 text-body-sm text-muted">
          <span
            aria-hidden="true"
            className="w-5 h-5 rounded-full border-2 border-teal border-t-transparent animate-spin"
          />
          <span>Memuat detail laporan admin...</span>
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <ErrorState
        title="Gagal Memuat Detail Laporan"
        message="Terjadi kendala saat mengambil detail laporan dari server."
        onRetry={() => void refetch()}
      />
    )
  }

  if (!report) {
    return (
      <div className="space-y-6">
        <EmptyState
          title="Laporan Tidak Ditemukan"
          description="Data laporan tidak ditemukan."
        />
        <div className="text-center">
          <Link to="/admin/laporan" className="btn btn-primary">
            Kembali ke Daftar Laporan
          </Link>
        </div>
      </div>
    )
  }

  const coordsText =
    report.coordinates.latitude !== null &&
    report.coordinates.longitude !== null
      ? `${report.coordinates.latitude}, ${report.coordinates.longitude}`
      : 'Tidak tersedia'

  const handleOpenModeration = () => {
    const item: AdminReportItem = {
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
      coordinates: coordsText,
      status: report.status,
      photo: report.photo,
      photoAlt: report.photoAlt,
      description: report.description,
      adminNote: report.adminResponse?.message ?? '',
      rejectionReason: report.rejectionReason ?? '',
    }
    onInspectReport(item)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <Link
            id="admin-detail-back-link"
            to="/admin/laporan"
            className="btn btn-outline btn-sm"
          >
            <span aria-hidden="true">&larr;</span>
            <span>Semua Laporan</span>
          </Link>
          <span className="text-report-code text-navy">
            #{report.reportNumber}
          </span>
          <StatusBadge status={report.status} />
        </div>

        <button
          id="admin-detail-moderate-btn"
          type="button"
          onClick={handleOpenModeration}
          className="btn btn-primary btn-sm"
        >
          Moderasi Laporan
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-surface border border-line rounded-xl p-5 sm:p-6 space-y-4">
            <span className="text-xs font-semibold text-teal-800">
              {report.category}
            </span>
            <h1 className="heading-1">{report.title}</h1>

            <dl className="pt-3 border-t border-line grid grid-cols-1 sm:grid-cols-2 gap-3 text-body-sm">
              <div>
                <dt className="text-xs font-semibold text-muted">Lokasi</dt>
                <dd className="text-ink-secondary mt-0.5">{report.location}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-muted">
                  Waktu Dilaporkan
                </dt>
                <dd className="text-ink-secondary mt-0.5">
                  <time>{formatDateTime(report.reportedAt || report.date)}</time>
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-muted">Wilayah</dt>
                <dd className="text-ink-secondary mt-0.5">{report.area}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-muted">
                  Koordinat GPS
                </dt>
                <dd className="font-mono text-xs text-navy mt-0.5">
                  {coordsText}
                </dd>
              </div>
            </dl>
          </div>

          <figure className="bg-surface border border-line rounded-xl overflow-hidden m-0">
            <div className="aspect-16/9 bg-surface-subtle border-b border-line">
              <img
                src={report.photo}
                alt={report.photoAlt}
                className="w-full h-full object-cover"
              />
            </div>
            <figcaption className="px-5 py-3 text-xs text-muted">
              Dokumentasi visual bukti laporan
            </figcaption>
          </figure>

          <div className="bg-surface border border-line rounded-xl p-5 sm:p-6 space-y-3 mt-4">
            <h2 className="heading-3">Deskripsi Permasalahan</h2>
            <p className="text-body text-ink-secondary leading-relaxed">
              {report.description}
            </p>
          </div>
        </div>

        <aside className="lg:col-span-5 space-y-6">
          <div className="bg-surface border border-line rounded-xl p-5 sm:p-6 space-y-3">
            <p className="text-eyebrow text-teal">Identitas Pelapor (Privat)</p>
            <dl className="divide-y divide-line text-body-sm">
              <div className="py-2 first:pt-0 flex items-center justify-between gap-2">
                <dt className="text-muted">Nama Pelapor</dt>
                <dd className="font-semibold text-ink">
                  {report.reporterName}
                </dd>
              </div>
              <div className="py-2 flex items-center justify-between gap-2">
                <dt className="text-muted">Email</dt>
                <dd className="font-medium text-ink break-all">
                  {report.reporterEmail}
                </dd>
              </div>
              <div className="py-2 last:pb-0 flex items-center justify-between gap-2">
                <dt className="text-muted">Publikasi</dt>
                <dd className="font-medium text-ink">
                  {report.isPublicModerated ? 'Tayang Publik' : 'Belum Tayang'}
                </dd>
              </div>
            </dl>
          </div>

          {report.status === 'ditolak' && report.rejectionReason && (
            <div
              role="alert"
              className="bg-danger-soft border border-danger/40 rounded-xl p-5 space-y-2"
            >
              <h2 className="heading-4 text-danger-ink">Alasan Penolakan</h2>
              <p className="text-body-sm text-danger-ink leading-relaxed">
                {report.rejectionReason}
              </p>
            </div>
          )}

          {report.adminResponse && (
            <div className="bg-surface border border-line rounded-xl p-5 space-y-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h2 className="heading-4">Catatan Tindak Lanjut</h2>
                <time className="text-xs text-muted">
                  {formatDateTime(report.adminResponse.updatedAt)}
                </time>
              </div>
              <p className="text-body-sm text-ink-secondary leading-relaxed">
                {report.adminResponse.message}
              </p>
            </div>
          )}

          <div className="bg-surface border border-line rounded-xl p-5 sm:p-6 space-y-4">
            <h2 className="heading-3">Lini Masa Penanganan</h2>
            <ReportTimeline
              status={report.status}
              timeline={report.timeline}
            />
          </div>
        </aside>
      </div>
    </div>
  )
}

export default AdminReportDetailPage
