import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import ReportTimeline from '@/features/reports/presentation/components/ReportTimeline'
import { useUserReportDetail } from '@/features/user-dashboard/application/useUserDashboard'
import EmptyState from '@/shared/ui/EmptyState'
import ErrorState from '@/shared/ui/ErrorState'
import StatusBadge from '@/shared/ui/StatusBadge'
import { formatDateTime } from '@/shared/utils/dateFormatter'

function UserReportDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [copied, setCopied] = useState(false)
  const { data: report, isLoading, isError, refetch } = useUserReportDetail(id)

  const handleCopyNumber = async () => {
    if (!report?.reportNumber || !navigator.clipboard) return
    try {
      await navigator.clipboard.writeText(report.reportNumber)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // Abaikan jika clipboard dibatasi browser
    }
  }

  if (isLoading) {
    return (
      <div className="py-16 flex items-center justify-center">
        <div className="flex items-center gap-3 text-body-sm text-muted">
          <span
            aria-hidden="true"
            className="w-5 h-5 rounded-full border-2 border-teal border-t-transparent animate-spin"
          />
          <span>Memuat detail laporan Anda...</span>
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <ErrorState
        title="Gagal Memuat Detail Laporan"
        message="Terjadi kendala saat mengambil data laporan Anda. Silakan coba kembali."
        onRetry={() => void refetch()}
      />
    )
  }

  if (!report) {
    return (
      <div className="space-y-6">
        <EmptyState
          title="Laporan Tidak Ditemukan"
          description="Laporan tidak ditemukan atau bukan milik akun Anda."
        />
        <div className="text-center">
          <Link to="/dashboard/laporan-saya" className="btn btn-primary">
            Kembali ke Daftar Laporan Saya
          </Link>
        </div>
      </div>
    )
  }

  const isRejected = report.status === 'ditolak'

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <Link
            id="user-detail-back-link"
            to="/dashboard/laporan-saya"
            className="btn btn-outline btn-sm"
          >
            <span aria-hidden="true">&larr;</span>
            <span>Laporan Saya</span>
          </Link>
          <span className="text-report-code text-navy">
            #{report.reportNumber}
          </span>
        </div>

        <StatusBadge status={report.status} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-surface border border-line rounded-xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs font-semibold text-teal-800">
                {report.category}
              </span>

              <div className="inline-flex items-center gap-2 bg-surface-subtle px-2.5 py-1 rounded-xs border border-line">
                <span className="text-xs text-muted">No. Tiket:</span>
                <span className="text-report-code text-navy">
                  {report.reportNumber}
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopyNumber()}
                  className="text-[11px] font-semibold text-teal hover:text-teal-800 cursor-pointer ml-1"
                >
                  {copied ? 'Tersalin' : 'Salin'}
                </button>
              </div>
            </div>

            <h1 className="heading-1">{report.title}</h1>

            <div className="pt-3 border-t border-line grid grid-cols-1 sm:grid-cols-2 gap-3 text-body-sm text-muted">
              <div>
                <span className="text-xs font-semibold block">Lokasi</span>
                <span className="text-ink-secondary">{report.location}</span>
              </div>
              <div>
                <span className="text-xs font-semibold block">
                  Waktu Dilaporkan
                </span>
                <time className="text-ink-secondary">
                  {formatDateTime(report.reportedAt || report.date)}
                </time>
              </div>
            </div>
          </div>

          <figure className="bg-surface border border-line rounded-xl overflow-hidden m-0">
            <div className="aspect-16/9 bg-surface-subtle border-b border-line">
              <img
                src={report.photo}
                alt={report.photoAlt}
                className="w-full h-full object-cover"
              />
            </div>
            <figcaption className="px-5 py-3 text-xs text-muted flex items-center justify-between gap-2 flex-wrap">
              <span>Foto bukti laporan</span>
              <span>Wilayah: {report.area}</span>
            </figcaption>
          </figure>

          <div className="bg-surface border border-line rounded-xl p-5 sm:p-6 space-y-4 mt-4">
            <h2 className="heading-3">Deskripsi Permasalahan</h2>
            <p className="text-body text-ink-secondary leading-relaxed">
              {report.description}
            </p>
          </div>
        </div>

        <aside className="lg:col-span-5 space-y-6">
          {isRejected && report.rejectionReason && (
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
                <h2 className="heading-4">Tanggapan Pengelola</h2>
                <time className="text-xs text-muted">
                  {formatDateTime(report.adminResponse.updatedAt)}
                </time>
              </div>
              <p className="text-body-sm text-ink-secondary leading-relaxed">
                {report.adminResponse.message}
              </p>
              <p className="text-xs text-muted">
                Oleh: {report.adminResponse.responder}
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

export default UserReportDetailPage
