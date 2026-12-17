export interface PaginationProps {
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
}

type PageItem = number | 'ellipsis-left' | 'ellipsis-right'

function getVisiblePages(currentPage: number, totalPages: number): PageItem[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1)
  }

  const items: PageItem[] = [1]
  const start = Math.max(2, currentPage - 1)
  const end = Math.min(totalPages - 1, currentPage + 1)

  if (start > 2) {
    items.push('ellipsis-left')
  }

  for (let page = start; page <= end; page += 1) {
    items.push(page)
  }

  if (end < totalPages - 1) {
    items.push('ellipsis-right')
  }

  items.push(totalPages)
  return items
}

/**
 * Reusable Pagination Component dengan ukuran tombol ramah layar ponsel (min 44px)
 */
function Pagination({
  currentPage,
  totalPages,
  onPageChange,
}: PaginationProps) {
  if (totalPages <= 1) return null

  const pages = getVisiblePages(currentPage, totalPages)

  return (
    <nav
      aria-label="Navigasi Halaman"
      className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4"
    >
      <p className="text-body-sm text-muted">
        Halaman <strong className="text-ink">{currentPage}</strong> dari{' '}
        <strong className="text-ink">{totalPages}</strong>
      </p>

      <div className="flex items-center gap-1.5 flex-wrap justify-center">
        <button
          id="pagination-prev-btn"
          type="button"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          className="btn btn-outline btn-sm min-h-11 px-3.5"
        >
          &larr; Sebelumnya
        </button>

        {pages.map((item) => {
          if (item === 'ellipsis-left' || item === 'ellipsis-right') {
            return (
              <span
                key={item}
                aria-hidden="true"
                className="min-w-9 h-11 inline-flex items-center justify-center text-sm font-semibold text-muted select-none"
              >
                &hellip;
              </span>
            )
          }

          const isCurrent = item === currentPage
          return (
            <button
              key={item}
              id={`pagination-page-${item}`}
              type="button"
              aria-current={isCurrent ? 'page' : undefined}
              onClick={() => onPageChange(item)}
              className={`btn btn-sm min-h-11 min-w-11 px-3 ${
                isCurrent ? 'btn-navy' : 'btn-outline'
              }`}
            >
              {item}
            </button>
          )
        })}

        <button
          id="pagination-next-btn"
          type="button"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          className="btn btn-outline btn-sm min-h-11 px-3.5"
        >
          Berikutnya &rarr;
        </button>
      </div>
    </nav>
  )
}

export default Pagination
