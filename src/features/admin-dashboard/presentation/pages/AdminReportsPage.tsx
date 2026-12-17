import { useLocation, useOutletContext } from 'react-router-dom'
import type { AdminOutletContext } from '@/features/admin-dashboard/domain/adminDashboard.types'
import AdminReportsTable from '@/features/admin-dashboard/presentation/components/AdminReportsTable'
import type { ReportStatus } from '@/shared/types/common'

interface ReportsRouteMeta {
  eyebrow: string
  title: string
  description: string
  lockedStatus: ReportStatus | null
}

const DEFAULT_META: ReportsRouteMeta = {
  eyebrow: 'Manajemen Data Aduan',
  title: 'Semua Laporan Masyarakat',
  description:
    'Kelola seluruh daftar laporan warga lengkap dengan pencarian, filter kategori, filter status, dan panel moderasi.',
  lockedStatus: null,
}

const ROUTE_META_BY_PATH: Record<string, ReportsRouteMeta> = {
  '/admin/laporan': DEFAULT_META,
  '/admin/menunggu-verifikasi': {
    eyebrow: 'Antrean Moderasi Awal',
    title: 'Laporan Menunggu Verifikasi',
    description:
      'Periksa kelengkapan foto bukti dan lokasi laporan baru sebelum dipublikasikan atau ditolak dengan alasan.',
    lockedStatus: 'menunggu_verifikasi',
  },
  '/admin/sedang-diproses': {
    eyebrow: 'Pemantauan Lapangan',
    title: 'Laporan Sedang Diproses',
    description:
      'Perbarui catatan tindak lanjut petugas atau tandai selesai apabila perbaikan infrastruktur telah tuntas.',
    lockedStatus: 'sedang_diproses',
  },
  '/admin/selesai': {
    eyebrow: 'Dokumentasi Tuntas',
    title: 'Arsip Laporan Selesai',
    description:
      'Daftar laporan permasalahan lingkungan yang telah selesai ditindaklanjuti.',
    lockedStatus: 'selesai',
  },
}

function AdminReportsPage() {
  const { pathname } = useLocation()
  const { reports, categories, onInspectReport, onQuickVerifyRequest } =
    useOutletContext<AdminOutletContext>()

  const meta = ROUTE_META_BY_PATH[pathname] ?? DEFAULT_META

  return (
    <div className="space-y-6">
      <section className="space-y-1">
        <p className="text-eyebrow text-teal">{meta.eyebrow}</p>
        <h1 className="heading-1">{meta.title}</h1>
        <p className="text-body text-muted max-w-3xl">{meta.description}</p>
      </section>

      <AdminReportsTable
        key={pathname}
        reports={reports}
        categories={categories}
        lockedStatus={meta.lockedStatus}
        onInspectReport={onInspectReport}
        onQuickVerifyRequest={onQuickVerifyRequest}
      />
    </div>
  )
}

export default AdminReportsPage
