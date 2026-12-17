import { useOutletContext } from 'react-router-dom'
import type { AdminOutletContext } from '@/features/admin-dashboard/domain/adminDashboard.types'
import {
  AdminCategoryChartCard,
  AdminRecentActivityCard,
  AdminStatusChartCard,
} from '@/features/admin-dashboard/presentation/components/AdminCharts'
import AdminReportsTable from '@/features/admin-dashboard/presentation/components/AdminReportsTable'
import DashboardStatCard from '@/shared/ui/DashboardStatCard'

function AdminOverviewPage() {
  const {
    reports,
    categories,
    activities,
    counts,
    onInspectReport,
    onSelectReportId,
    onQuickVerifyRequest,
  } = useOutletContext<AdminOutletContext>()

  return (
    <div className="space-y-8">
      <section className="space-y-1">
        <p className="text-eyebrow text-teal">Ringkasan Eksekutif &amp; Moderasi</p>
        <h1 className="heading-1">Admin Dashboard LaporWarga</h1>
        <p className="text-body text-muted max-w-3xl">
          Pantau statistik laporan masyarakat, distribusi kategori, riwayat
          moderasi terbaru, serta kelola tindak lanjut laporan masuk.
        </p>
      </section>

      <section aria-label="Ringkasan Statistik Laporan Admin">
        <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-5 gap-4">
          <DashboardStatCard
            label="Total Laporan"
            value={counts.total}
            subtitle="Seluruh laporan tercatat"
            variant="total"
          />
          <DashboardStatCard
            label="Menunggu Verifikasi"
            value={counts.pending}
            subtitle="Perlu pemeriksaan admin"
            variant="pending"
          />
          <DashboardStatCard
            label="Sedang Diproses"
            value={counts.processing}
            subtitle="Penanganan lapangan"
            variant="processing"
          />
          <DashboardStatCard
            label="Selesai"
            value={counts.resolved}
            subtitle="Tuntas ditindaklanjuti"
            variant="resolved"
          />
          <DashboardStatCard
            label="Ditolak"
            value={counts.rejected}
            subtitle="Disertai catatan alasan"
            variant="rejected"
          />
        </div>
      </section>

      <section
        aria-label="Visualisasi Data dan Aktivitas Moderasi"
        className="space-y-6"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6">
            <AdminStatusChartCard reports={reports} />
          </div>
          <div className="lg:col-span-6">
            <AdminCategoryChartCard
              reports={reports}
              categories={categories}
            />
          </div>
        </div>

        <AdminRecentActivityCard
          activities={activities}
          onSelectReportId={onSelectReportId}
        />
      </section>

      <section
        aria-labelledby="admin-table-section-heading"
        className="space-y-4"
      >
        <div>
          <h2 id="admin-table-section-heading" className="heading-2">
            Manajemen &amp; Moderasi Laporan
          </h2>
          <p className="text-body-sm text-muted mt-0.5">
            Klik tombol <strong>Detail &amp; Moderasi</strong> pada baris mana
            pun untuk memeriksa bukti, memverifikasi, menolak dengan alasan,
            mengubah status, atau menulis catatan tindak lanjut.
          </p>
        </div>

        <AdminReportsTable
          reports={reports}
          categories={categories}
          lockedStatus={null}
          onInspectReport={onInspectReport}
          onQuickVerifyRequest={onQuickVerifyRequest}
        />
      </section>
    </div>
  )
}

export default AdminOverviewPage
