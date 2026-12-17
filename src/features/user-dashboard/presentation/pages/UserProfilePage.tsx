import { Link } from 'react-router-dom'
import { useAuthStore } from '@/features/auth/application/authStore'
import { useUserDashboardReports } from '@/features/user-dashboard/application/useUserDashboard'

function getProfileInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'LW'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

function UserProfilePage() {
  const authUser = useAuthStore((state) => state.user)
  const user = {
    fullName: authUser?.fullName ?? 'Pengguna Warga',
    email: authUser?.email ?? '-',
    initials: getProfileInitials(authUser?.fullName ?? 'Warga'),
    roleLabel:
      authUser?.role === 'admin' ? 'Pengelola (Admin)' : 'Masyarakat (Warga)',
    joinedAt: '-',
  }
  const { data } = useUserDashboardReports({ page: 1, limit: 100 })
  const ownedReports = data?.data ?? []
  const totalReports = data?.meta.totalItems ?? ownedReports.length

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-eyebrow text-teal">Akun Masyarakat</p>
          <h1 className="heading-1 mt-0.5">Profil Saya</h1>
          <p className="text-body-sm text-muted mt-1">
            Informasi akun dan ringkasan aktivitas pelaporan Anda.
          </p>
        </div>

        <Link
          id="profile-create-report-btn"
          to="/buat-laporan"
          className="btn btn-primary self-start sm:self-auto"
        >
          Buat Laporan Baru
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-surface border border-line rounded-xl">
          <div className="px-6 py-5 border-b border-line flex items-center gap-4">
            <span className="w-12 h-12 rounded-full bg-navy text-white text-base font-bold flex items-center justify-center shrink-0">
              {user.initials}
            </span>
            <div>
              <h2 className="heading-2">{user.fullName}</h2>
              <p className="text-body-sm text-muted">{user.roleLabel}</p>
            </div>
          </div>

          <div className="p-6">
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-body-sm">
              <div className="p-3.5 rounded-lg bg-canvas border border-line">
                <dt className="text-xs font-semibold text-muted">
                  Nama Lengkap
                </dt>
                <dd className="font-semibold text-ink mt-1">{user.fullName}</dd>
              </div>

              <div className="p-3.5 rounded-lg bg-canvas border border-line">
                <dt className="text-xs font-semibold text-muted">
                  Alamat Email
                </dt>
                <dd className="font-medium text-ink mt-1 break-all">
                  {user.email}
                </dd>
              </div>

              <div className="p-3.5 rounded-lg bg-canvas border border-line">
                <dt className="text-xs font-semibold text-muted">Peran Akun</dt>
                <dd className="font-medium text-ink mt-1">{user.roleLabel}</dd>
              </div>

              <div className="p-3.5 rounded-lg bg-canvas border border-line">
                <dt className="text-xs font-semibold text-muted">
                  Terdaftar Sejak
                </dt>
                <dd className="font-medium text-ink mt-1">{user.joinedAt}</dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="lg:col-span-5 bg-surface border border-line rounded-xl p-6 flex flex-col justify-between gap-5">
          <div className="space-y-2">
            <h3 className="heading-3">Privasi &amp; Keamanan Akun</h3>
            <p className="text-body-sm text-muted leading-relaxed">
              Sesuai kebijakan keamanan LaporWarga, nama lengkap dan email Anda
              hanya terlihat di dashboard pribadi Anda serta pengelola resmi, dan
              tidak pernah ditampilkan pada daftar laporan publik.
            </p>
          </div>

          <div className="p-4 rounded-lg bg-surface-subtle border border-line space-y-2 text-body-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted">Total Laporan Saya</span>
              <strong className="text-navy">
                {totalReports} laporan
              </strong>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted">Status Selesai</span>
              <strong className="text-success">
                {ownedReports.filter((r) => r.status === 'selesai').length}{' '}
                laporan
              </strong>
            </div>
          </div>

          <Link
            id="profile-to-my-reports-btn"
            to="/dashboard/laporan-saya"
            className="btn btn-outline btn-block"
          >
            Lihat Riwayat Laporan Saya
          </Link>
        </div>
      </div>
    </div>
  )
}

export default UserProfilePage
