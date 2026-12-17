import { Link } from 'react-router-dom'
import type { Report } from '@/features/reports/domain/report.types'
import StatusBadge from '@/shared/ui/StatusBadge'
import { formatDate } from '@/shared/utils/dateFormatter'

export interface ReportCardProps {
  report: Report
}

/**
 * Reusable ReportCard menampilkan foto, judul, kategori, lokasi, tanggal, dan status.
 * Seluruh permukaan kartu dapat diklik untuk membuka halaman detail laporan (/laporan/:id).
 */
function ReportCard({ report }: ReportCardProps) {
  return (
    <article className="bg-surface border border-line rounded-xl relative overflow-hidden flex flex-col transition-colors hover:border-line-strong group focus-within:ring-2 focus-within:ring-teal">
      <div className="aspect-16/9 bg-surface-subtle border-b border-line overflow-hidden">
        <img
          src={report.photo}
          alt={report.photoAlt}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-xs font-semibold text-teal-800">
              {report.category}
            </span>
            <StatusBadge status={report.status} />
          </div>

          <h3 className="heading-3 line-clamp-2 group-hover:text-teal transition-colors">
            <Link
              id={`report-card-link-${report.id}`}
              to={`/laporan/${report.id}`}
              className="no-underline text-inherit focus:outline-none after:content-[''] after:absolute after:inset-0 after:z-10"
            >
              {report.title}
            </Link>
          </h3>
        </div>

        <div className="space-y-1.5 text-xs text-muted">
          <div className="flex items-start gap-1.5">
            <svg
              aria-hidden="true"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="shrink-0 mt-0.5 text-teal"
            >
              <path d="M12 21s-7-5.686-7-11a7 7 0 1 1 14 0c0 5.314-7 11-7 11Z" />
              <circle cx="12" cy="10" r="2.5" />
            </svg>
            <span className="line-clamp-1">{report.location}</span>
          </div>

          <div className="flex items-center gap-1.5">
            <svg
              aria-hidden="true"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="shrink-0 text-muted"
            >
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <path d="M16 2v4M8 2v4M3 10h18" />
            </svg>
            <time>{formatDate(report.date)}</time>
          </div>
        </div>
      </div>
    </article>
  )
}

export default ReportCard
