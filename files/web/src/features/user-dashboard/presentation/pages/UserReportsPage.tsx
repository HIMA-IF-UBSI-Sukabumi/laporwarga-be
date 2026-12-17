import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useUserDashboardReports } from '@/features/user-dashboard/application/useUserDashboard'
import UserReportsSection from '@/features/user-dashboard/presentation/components/UserReportsSection'

const ITEMS_PER_PAGE = 10

function UserReportsPage() {
  const [page, setPage] = useState(1)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const { data, isLoading } = useUserDashboardReports({
    page,
    limit: ITEMS_PER_PAGE,
    search: searchQuery,
    status: statusFilter,
  })

  const ownedReports = data?.data ?? []

  return (
    <div className="space-y-8">
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-eyebrow text-teal">Riwayat Aduan Pribadi</p>
          <h1 className="heading-1">Daftar Laporan Saya</h1>
          <p className="text-body text-muted max-w-2xl">
            Seluruh riwayat laporan yang dikirim dari akun Anda beserta
            perkembangan verifikasi dan tindak lanjutnya.
          </p>
        </div>

        <Link
          id="dashboard-reports-create-btn"
          to="/buat-laporan"
          className="btn btn-primary shrink-0 self-start md:self-auto"
        >
          Buat Laporan
        </Link>
      </section>

      <UserReportsSection
        reports={ownedReports}
        meta={data?.meta}
        isLoading={isLoading}
        heading="Filter & Pencarian Laporan"
        description="Cari berdasarkan judul, nomor tiket, atau saring berdasarkan status penanganan."
        searchQuery={searchQuery}
        statusFilter={statusFilter}
        onSearchChange={(nextSearch) => {
          setSearchQuery(nextSearch)
          setPage(1)
        }}
        onStatusFilterChange={(nextStatus) => {
          setStatusFilter(nextStatus)
          setPage(1)
        }}
        onPageChange={setPage}
      />
    </div>
  )
}

export default UserReportsPage
