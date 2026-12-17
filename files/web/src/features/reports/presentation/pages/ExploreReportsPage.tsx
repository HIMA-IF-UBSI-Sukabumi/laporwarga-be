import { useMemo, useRef, useState, type ChangeEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useExploreReports } from '@/features/reports/application/useExploreReports'
import ReportCard from '@/features/reports/presentation/components/ReportCard'
import ReportGridSkeleton from '@/features/reports/presentation/components/ReportGridSkeleton'
import { useCategoriesQuery } from '@/shared/api/categories'
import { PUBLIC_STATUS_FILTER_OPTIONS } from '@/shared/config/designTokens'
import EmptyState from '@/shared/ui/EmptyState'
import ErrorState from '@/shared/ui/ErrorState'
import Pagination from '@/shared/ui/Pagination'

const ITEMS_PER_PAGE = 6

function ExploreReportsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const resultsTopRef = useRef<HTMLElement | null>(null)

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('all')
  const [selectedLocation, setSelectedLocation] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)

  const categoriesQuery = useCategoriesQuery()
  const categoryOptions = useMemo(
    () =>
      (categoriesQuery.data ?? []).map((cat) => ({
        id: cat.slug,
        name: cat.name,
      })),
    [categoriesQuery.data],
  )

  const paramCategory = searchParams.get('kategori')
  const selectedCategory = useMemo(() => {
    if (!paramCategory) return 'all'
    return categoryOptions.some((cat) => cat.id === paramCategory)
      ? paramCategory
      : 'all'
  }, [paramCategory, categoryOptions])

  const { data, isLoading, isError, refetch } = useExploreReports({
    search: searchQuery,
    category: selectedCategory,
    status: selectedStatus,
    area: selectedLocation,
    page: currentPage,
    limit: ITEMS_PER_PAGE,
  })

  const reports = useMemo(() => data?.data ?? [], [data?.data])
  const meta = data?.meta

  const syncCategoryQueryParam = (categoryValue: string) => {
    const nextParams = new URLSearchParams(searchParams)
    if (categoryValue === 'all') {
      nextParams.delete('kategori')
    } else {
      nextParams.set('kategori', categoryValue)
    }
    setSearchParams(nextParams, { replace: true })
  }

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(event.target.value)
    setCurrentPage(1)
  }

  const handleClearSearch = () => {
    setSearchQuery('')
    setCurrentPage(1)
  }

  const handleCategoryChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const nextCategory = event.target.value
    setCurrentPage(1)
    syncCategoryQueryParam(nextCategory)
  }

  const handleStatusChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setSelectedStatus(event.target.value)
    setCurrentPage(1)
  }

  const handleLocationChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setSelectedLocation(event.target.value)
    setCurrentPage(1)
  }

  const handleResetFilters = () => {
    setSearchQuery('')
    setSelectedStatus('all')
    setSelectedLocation('all')
    setCurrentPage(1)
    syncCategoryQueryParam('all')
  }

  const handleRetryLoad = () => {
    void refetch()
  }

  const areaOptions = useMemo(() => {
    const areas = new Set<string>()
    for (const report of reports) {
      if (report.area) areas.add(report.area)
    }
    return Array.from(areas).sort()
  }, [reports])

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'all' ||
    selectedStatus !== 'all' ||
    selectedLocation !== 'all'

  const totalPages = meta?.totalPages ?? 1
  const safeCurrentPage = meta?.page ?? currentPage

  const handlePageChange = (nextPage: number) => {
    setCurrentPage(nextPage)
    if (resultsTopRef.current) {
      resultsTopRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      })
    }
  }

  return (
    <div className="flex flex-col flex-1 bg-canvas">
      <section className="bg-surface border-b border-line py-8 sm:py-10">
        <div className="lw-container flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-2.5">
            <p className="text-eyebrow text-teal">Daftar Laporan Publik</p>

            <h1 className="heading-1">Jelajahi Laporan Masyarakat</h1>
            <p className="text-body text-muted">
              Telusuri laporan permasalahan infrastruktur dan fasilitas umum
              berdasarkan kata kunci judul, kategori, status penanganan, maupun
              wilayah lokasi.
            </p>
          </div>

          <div className="shrink-0">
            <Link
              id="explore-header-create-btn"
              to="/buat-laporan"
              className="btn btn-primary"
            >
              <svg
                aria-hidden="true"
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.25"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 5v14M5 12h14" />
              </svg>
              <span>Buat Laporan Baru</span>
            </Link>
          </div>
        </div>
      </section>

      <section ref={resultsTopRef} className="lw-section flex-1">
        <div className="lw-container space-y-6">
          <div className="card p-5 sm:p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4">
              <div className="sm:col-span-2 lg:col-span-4 form-group">
                <label htmlFor="explore-search-input" className="form-label">
                  Cari Judul Laporan
                </label>
                <div className="relative">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-muted"
                  >
                    <svg
                      width="17"
                      height="17"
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
                    id="explore-search-input"
                    type="search"
                    value={searchQuery}
                    onChange={handleSearchChange}
                    placeholder="Ketik kata kunci judul..."
                    className="input-field pl-10 pr-9"
                  />

                  {searchQuery && (
                    <button
                      id="explore-clear-search-btn"
                      type="button"
                      onClick={handleClearSearch}
                      aria-label="Bersihkan kata kunci pencarian"
                      className="absolute inset-y-0 right-2 my-auto w-7 h-7 rounded-xs text-muted hover:text-ink hover:bg-surface-subtle flex items-center justify-center cursor-pointer"
                    >
                      &times;
                    </button>
                  )}
                </div>
              </div>

              <div className="lg:col-span-3 form-group">
                <label htmlFor="explore-category-select" className="form-label">
                  Kategori
                </label>
                <select
                  id="explore-category-select"
                  value={selectedCategory}
                  onChange={handleCategoryChange}
                  className="select-field"
                >
                  <option value="all">Semua Kategori</option>
                  {categoryOptions.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-2 form-group">
                <label htmlFor="explore-status-select" className="form-label">
                  Status
                </label>
                <select
                  id="explore-status-select"
                  value={selectedStatus}
                  onChange={handleStatusChange}
                  className="select-field"
                >
                  {PUBLIC_STATUS_FILTER_OPTIONS.map((statusOption) => (
                    <option key={statusOption.value} value={statusOption.value}>
                      {statusOption.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-3 form-group">
                <label htmlFor="explore-location-select" className="form-label">
                  Lokasi Wilayah
                </label>
                <select
                  id="explore-location-select"
                  value={selectedLocation}
                  onChange={handleLocationChange}
                  className="select-field"
                >
                  <option value="all">Semua Lokasi</option>
                  {areaOptions.map((locationName) => (
                    <option key={locationName} value={locationName}>
                      {locationName}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="pt-3 border-t border-line flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3 text-body-sm">
                <p className="text-muted">
                  Menampilkan{' '}
                  <strong className="text-ink">
                    {!isLoading && !isError ? reports.length : 0}
                  </strong>{' '}
                  {meta ? (
                    <>
                      dari{' '}
                      <strong className="text-ink">{meta.totalItems}</strong>{' '}
                    </>
                  ) : null}
                  laporan
                </p>

                {hasActiveFilters && (
                  <button
                    id="explore-reset-filters-btn"
                    type="button"
                    onClick={handleResetFilters}
                    className="text-xs font-semibold text-teal hover:text-teal-800 underline underline-offset-2 cursor-pointer"
                  >
                    Reset Filter
                  </button>
                )}
              </div>
            </div>
          </div>

          {isLoading && <ReportGridSkeleton count={ITEMS_PER_PAGE} />}

          {!isLoading && isError && (
            <ErrorState
              title="Gagal Memuat Daftar Laporan"
              message="Terjadi kendala saat mengambil daftar laporan dari server. Klik tombol di bawah untuk mencoba kembali."
              onRetry={handleRetryLoad}
            />
          )}

          {!isLoading && !isError && reports.length === 0 && (
            <EmptyState
              title="Tidak Ada Laporan yang Sesuai"
              description="Pencarian judul atau kombinasi filter yang Anda pilih tidak cocok dengan laporan mana pun. Silakan atur ulang filter untuk melihat seluruh daftar laporan."
              onReset={handleResetFilters}
            />
          )}

          {!isLoading && !isError && reports.length > 0 && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {reports.map((report) => (
                  <ReportCard key={report.id} report={report} />
                ))}
              </div>

              <Pagination
                currentPage={safeCurrentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

export default ExploreReportsPage
