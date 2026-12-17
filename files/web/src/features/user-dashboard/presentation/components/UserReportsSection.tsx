import { Link } from 'react-router-dom'
import type { Report } from '@/features/reports/domain/report.types'
import UserReportRowCard from '@/features/user-dashboard/presentation/components/UserReportRowCard'
import { ALL_STATUS_FILTER_OPTIONS } from '@/shared/config/designTokens'
import type { PaginationMeta } from '@/shared/types/common'
import EmptyState from '@/shared/ui/EmptyState'
import Pagination from '@/shared/ui/Pagination'

export interface UserReportsSectionProps {
  reports: Report[]
  meta?: PaginationMeta
  isLoading?: boolean
  heading: string
  description: string
  searchQuery: string
  statusFilter: string
  onSearchChange: (nextSearch: string) => void
  onStatusFilterChange: (nextStatus: string) => void
  onPageChange: (nextPage: number) => void
}

function UserReportsSection({
  reports,
  meta,
  isLoading = false,
  heading,
  description,
  searchQuery,
  statusFilter,
  onSearchChange,
  onStatusFilterChange,
  onPageChange,
}: UserReportsSectionProps) {
  const hasFilterOrSearch = searchQuery.trim() !== '' || statusFilter !== 'all'

  const handleResetFilters = () => {
    onSearchChange('')
    onStatusFilterChange('all')
  }

  return (
    <section aria-labelledby="user-activity-heading" className="space-y-5">
      <div className="bg-surface border border-line rounded-xl p-5 space-y-4">
        <div>
          <h2 id="user-activity-heading" className="heading-2">
            {heading}
          </h2>
          <p className="text-body-sm text-muted mt-0.5">{description}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 pt-3 border-t border-line">
          <div className="md:col-span-7 form-group">
            <label htmlFor="user-report-search" className="form-label">
              Cari Judul atau Nomor Laporan
            </label>
            <div className="relative">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-muted"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
              </span>
              <input
                id="user-report-search"
                type="search"
                value={searchQuery}
                onChange={(event) => onSearchChange(event.target.value)}
                placeholder="Ketik judul atau nomor laporan (misal: LW-2026-0412)..."
                className="input-field pl-9 pr-9"
              />
              {searchQuery && (
                <button
                  id="user-clear-search-btn"
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Bersihkan pencarian"
                  className="absolute inset-y-0 right-2 my-auto w-7 h-7 rounded-xs text-muted hover:text-ink hover:bg-surface-subtle flex items-center justify-center cursor-pointer"
                >
                  &times;
                </button>
              )}
            </div>
          </div>

          <div className="md:col-span-5 form-group">
            <label htmlFor="user-report-status-filter" className="form-label">
              Filter Status
            </label>
            <select
              id="user-report-status-filter"
              value={statusFilter}
              onChange={(event) => onStatusFilterChange(event.target.value)}
              className="select-field"
            >
              {ALL_STATUS_FILTER_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
          <span>
            Menampilkan <strong className="text-ink">{reports.length}</strong>{' '}
            {meta ? (
              <>
                dari <strong className="text-ink">{meta.totalItems}</strong>{' '}
              </>
            ) : null}
            laporan milik Anda
          </span>

          {hasFilterOrSearch && (
            <button
              id="user-reset-filter-btn"
              type="button"
              onClick={handleResetFilters}
              className="font-semibold text-teal hover:text-teal-800 underline underline-offset-2 cursor-pointer"
            >
              Reset Pencarian &amp; Filter
            </button>
          )}
        </div>
      </div>

      {isLoading ? (
        <div
          role="status"
          className="bg-surface border border-line rounded-xl p-5 space-y-3 animate-pulse"
        >
          <div className="text-xs font-medium text-muted">
            Memuat laporan Anda...
          </div>
          {[1, 2, 3].map((row) => (
            <div
              key={row}
              className="h-20 rounded-md bg-surface-subtle border border-line"
            />
          ))}
        </div>
      ) : reports.length === 0 && !hasFilterOrSearch ? (
        <div className="bg-surface border border-line rounded-xl p-8 sm:p-12 text-center space-y-4">
          <div className="space-y-1.5 max-w-md mx-auto">
            <h3 className="heading-2">Belum Ada Laporan yang Anda Kirim</h3>
            <p className="text-body-sm text-muted">
              Anda belum memiliki riwayat laporan permasalahan lingkungan.
              Laporkan kerusakan fasilitas umum di sekitar Anda agar segera
              ditindaklanjuti.
            </p>
          </div>

          <div className="pt-2">
            <Link
              id="empty-user-create-report-btn"
              to="/buat-laporan"
              className="btn btn-primary"
            >
              Buat Laporan Pertama
            </Link>
          </div>
        </div>
      ) : reports.length === 0 ? (
        <EmptyState
          title="Tidak Ada Laporan Anda yang Cocok"
          description="Kata kunci pencarian atau filter status yang dipilih belum cocok dengan riwayat laporan milik Anda."
          onReset={handleResetFilters}
        />
      ) : (
        <div className="space-y-4">
          {reports.map((report) => (
            <UserReportRowCard key={report.id} report={report} />
          ))}

          {meta && meta.totalPages > 1 && (
            <Pagination
              currentPage={meta.page}
              totalPages={meta.totalPages}
              onPageChange={onPageChange}
            />
          )}
        </div>
      )}
    </section>
  )
}

export default UserReportsSection
