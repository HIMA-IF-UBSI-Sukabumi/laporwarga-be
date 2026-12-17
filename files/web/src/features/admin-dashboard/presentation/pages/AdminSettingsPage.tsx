import { Link } from 'react-router-dom'
import { useAuthStore } from '@/features/auth/application/authStore'
import { REPORT_STATUS } from '@/shared/config/designTokens'
import type { ReportStatus } from '@/shared/types/common'
import StatusBadge from '@/shared/ui/StatusBadge'

const STATUS_WORKFLOW_ORDER: ReportStatus[] = [
  'menunggu_verifikasi',
  'diverifikasi',
  'sedang_diproses',
  'selesai',
  'ditolak',
]

function AdminSettingsPage() {
  const authUser = useAuthStore((state) => state.user)

  return (
    <div className="space-y-6">
      <div>
        <p className="text-eyebrow text-teal">Konfigurasi &amp; Kebijakan</p>
        <h1 className="heading-1 mt-0.5">
          Pengaturan &amp; Kebijakan Moderasi
        </h1>
        <p className="text-body text-muted mt-1 max-w-2xl">
          Ringkasan sesi pengelola aktif, standar alur status laporan, dan
          kebijakan privasi LaporWarga.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-5 space-y-6">
          <article className="bg-surface border border-line rounded-xl p-6 space-y-4">
            <div className="space-y-1">
              <p className="text-eyebrow text-teal">Akun Pengelola</p>
              <h2 className="heading-3">Sesi Admin Aktif</h2>
            </div>

            <dl className="divide-y divide-line text-body-sm">
              <div className="py-2.5 first:pt-0 flex items-center justify-between gap-3">
                <dt className="text-muted">Nama Pengelola</dt>
                <dd className="font-semibold text-ink">
                  {authUser?.fullName ?? '-'}
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-3">
                <dt className="text-muted">Email</dt>
                <dd className="font-medium text-ink break-all">
                  {authUser?.email ?? '-'}
                </dd>
              </div>
              <div className="py-2.5 last:pb-0 flex items-center justify-between gap-3">
                <dt className="text-muted">Hak Akses</dt>
                <dd className="font-semibold text-teal-800">
                  {authUser?.role === 'admin' ? 'Administrator' : 'Warga'}
                </dd>
              </div>
            </dl>
          </article>

          <article className="bg-surface border border-line rounded-xl p-6 space-y-4">
            <div className="space-y-1">
              <p className="text-eyebrow text-teal">Navigasi Cepat</p>
              <h2 className="heading-3">Pintasan Pengelolaan</h2>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              <Link
                to="/admin/menunggu-verifikasi"
                className="btn btn-outline btn-sm justify-between"
              >
                <span>Buka Antrean Menunggu Verifikasi</span>
                <span aria-hidden="true">&rarr;</span>
              </Link>
              <Link
                to="/admin/kategori"
                className="btn btn-outline btn-sm justify-between"
              >
                <span>Kelola Kategori Laporan</span>
                <span aria-hidden="true">&rarr;</span>
              </Link>
              <Link
                to="/admin/pengguna"
                className="btn btn-outline btn-sm justify-between"
              >
                <span>Kelola Akun Pengguna</span>
                <span aria-hidden="true">&rarr;</span>
              </Link>
            </div>
          </article>
        </section>

        <section className="lg:col-span-7 space-y-6">
          <article className="bg-surface border border-line rounded-xl p-6 space-y-4">
            <div className="space-y-1">
              <p className="text-eyebrow text-teal">Standar Operasional</p>
              <h2 className="heading-3">Alur &amp; Arti Status Moderasi</h2>
              <p className="text-body-sm text-muted">
                Setiap laporan melewati tahap verifikasi sebelum tayang di
                daftar publik.
              </p>
            </div>

            <div className="divide-y divide-line">
              {STATUS_WORKFLOW_ORDER.map((statusKey) => {
                const config = REPORT_STATUS[statusKey]
                return (
                  <div
                    key={statusKey}
                    className="py-3.5 first:pt-1 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                  >
                    <div className="shrink-0">
                      <StatusBadge status={statusKey} />
                    </div>
                    <p className="text-body-sm text-ink-secondary sm:text-right max-w-md">
                      {config.description}
                    </p>
                  </div>
                )
              })}
            </div>
          </article>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <article className="bg-surface border border-line rounded-xl p-5 space-y-2">
              <p className="text-eyebrow text-teal">Aturan Publikasi</p>
              <h3 className="heading-4">Moderasi Sebelum Tayang</h3>
              <p className="text-body-sm text-muted leading-relaxed">
                Laporan baru berstatus <strong>Menunggu Verifikasi</strong> dan
                hanya muncul di halaman publik setelah diverifikasi pengelola.
              </p>
            </article>

            <article className="bg-surface border border-line rounded-xl p-5 space-y-2">
              <p className="text-eyebrow text-teal">Keamanan &amp; Privasi</p>
              <h3 className="heading-4">Perlindungan Identitas Pelapor</h3>
              <p className="text-body-sm text-muted leading-relaxed">
                Nama dan email pelapor hanya tampil di panel admin dan dashboard
                pemilik akun, tidak pernah di halaman publik.
              </p>
            </article>
          </div>
        </section>
      </div>
    </div>
  )
}

export default AdminSettingsPage
