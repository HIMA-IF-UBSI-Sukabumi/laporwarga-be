import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '@/features/auth/application/authStore'
import { useUserDashboardReports } from '@/features/user-dashboard/application/useUserDashboard'
import UserReportsSection from '@/features/user-dashboard/presentation/components/UserReportsSection'
import DashboardStatCard from '@/shared/ui/DashboardStatCard'

const ITEMS_PER_PAGE = 5

function UserOverviewPage() {
  const authUser = useAuthStore((state) => state.user)
  const displayName = authUser?.fullName ?? 'Warga'

  const [page, setPage] = useState(1)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const { data, isLoading } = useUserDashboardReports({
    page,
    limit: ITEMS_PER_PAGE,
    search: searchQuery,
    status: statusFilter,
  })

  const ownedReports = useMemo(() => data?.data ?? [], [data?.data])
  const meta = data?.meta

  const stats = useMemo(
    () => ({
      total: meta?.totalItems ?? ownedReports.length,
      pending: ownedReports.filter((r) => r.status === 'menunggu_verifikasi')
        .length,
      processing: ownedReports.filter((r) => r.status === 'sedang_diproses')
        .length,
      resolved: ownedReports.filter((r) => r.status === 'selesai').length,
    }),
    [ownedReports, meta?.totalItems],
  )

  const handleStatusChange = (nextStatus: string) => {
    setStatusFilter(nextStatus)
    setPage(1)
  }

  const handleSearchChange = (nextSearch: string) => {
    setSearchQuery(nextSearch)
    setPage(1)
  }

  return (
    <div className="space-y-8">
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-eyebrow text-teal">Dashboard Warga</p>
          <h1 className="heading-1">Selamat datang, {displayName}</h1>
          <p className="text-body text-muted max-w-2xl">
            Pantau perkembangan status laporan infrastruktur yang telah Anda
            sampaikan kepada pengelola lingkungan.
          </p>
        </div>

        <Link
          id="dashboard-header-create-btn"
          to="/buat-laporan"
          className="btn btn-primary shrink-0 self-start md:self-auto"
        >
          Buat Laporan
        </Link>
      </section>

      <section aria-label="Ringkasan Statistik Laporan Pengguna">
        <div className="grid grid-cols-1 xs:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
          <DashboardStatCard
            id="stat-card-user-total"
            label="Total Laporan"
            value={stats.total}
            subtitle="Seluruh laporan milik Anda"
            variant="total"
            isActive={statusFilter === 'all'}
            onClick={() => handleStatusChange('all')}
          />
          <DashboardStatCard
            id="stat-card-user-pending"
            label="Menunggu Verifikasi"
            value={stats.pending}
            subtitle="Dalam antrean pemeriksaan admin"
            variant="pending"
            isActive={statusFilter === 'menunggu_verifikasi'}
            onClick={() => handleStatusChange('menunggu_verifikasi')}
          />
          <DashboardStatCard
            id="stat-card-user-processing"
            label="Sedang Diproses"
            value={stats.processing}
            subtitle="Sedang ditindaklanjuti petugas"
            variant="processing"
            isActive={statusFilter === 'sedang_diproses'}
            onClick={() => handleStatusChange('sedang_diproses')}
          />
          <DashboardStatCard
            id="stat-card-user-resolved"
            label="Selesai"
            value={stats.resolved}
            subtitle="Telah tuntas ditangani"
            variant="resolved"
            isActive={statusFilter === 'selesai'}
            onClick={() => handleStatusChange('selesai')}
          />
        </div>
      </section>

      <UserReportsSection
        reports={ownedReports}
        meta={meta}
        isLoading={isLoading}
        heading="Aktivitas Laporan Saya"
        description="Menampilkan laporan milik akun Anda beserta perkembangan verifikasi dan tindak lanjutnya."
        searchQuery={searchQuery}
        statusFilter={statusFilter}
        onSearchChange={handleSearchChange}
        onStatusFilterChange={handleStatusChange}
        onPageChange={setPage}
      />
    </div>
  )
}

export default UserOverviewPage
