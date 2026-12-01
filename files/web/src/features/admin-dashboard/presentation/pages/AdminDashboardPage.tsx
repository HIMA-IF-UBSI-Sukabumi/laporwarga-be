import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useOutletContext } from 'react-router-dom'
import {
  adminCategorySchema,
  type AdminCategorySchemaValues,
} from '@/features/admin-dashboard/domain/adminCategorySchema'
import type {
  AdminCategory,
  AdminOutletContext,
  AdminView,
} from '@/features/admin-dashboard/domain/adminDashboard.types'
import {
  AdminCategoryChartCard,
  AdminRecentActivityCard,
  AdminStatusChartCard,
} from '@/features/admin-dashboard/presentation/components/AdminCharts'
import AdminReportsTable from '@/features/admin-dashboard/presentation/components/AdminReportsTable'
import type { ReportStatus } from '@/shared/types/common'
import DashboardStatCard from '@/shared/ui/DashboardStatCard'

interface ViewMetadata {
  eyebrow: string
  title: string
  description: string
  lockedStatus: ReportStatus | null
}

const VIEW_METADATA: Record<
  Exclude<AdminView, 'categories' | 'settings'>,
  ViewMetadata
> = {
  dashboard: {
    eyebrow: 'Ringkasan Eksekutif & Moderasi',
    title: 'Admin Dashboard LaporWarga',
    description:
      'Pantau statistik laporan masyarakat, distribusi kategori, riwayat moderasi terbaru, serta kelola tindak lanjut laporan masuk.',
    lockedStatus: null,
  },
  all: {
    eyebrow: 'Manajemen Data Aduan',
    title: 'Semua Laporan Masyarakat',
    description:
      'Kelola seluruh daftar laporan dummy lengkap dengan pencarian, filter kategori, filter status, dan panel moderasi.',
    lockedStatus: null,
  },
  pending: {
    eyebrow: 'Antrean Moderasi Awal',
    title: 'Laporan Menunggu Verifikasi',
    description:
      'Periksa kelengkapan foto bukti dan lokasi laporan baru sebelum dipublikasikan atau ditolak dengan alasan.',
    lockedStatus: 'menunggu_verifikasi',
  },
  processing: {
    eyebrow: 'Pemantauan Lapangan',
    title: 'Laporan Sedang Diproses',
    description:
      'Perbarui catatan tindak lanjut petugas atau tandai selesai apabila perbaikan infrastruktur telah tuntas.',
    lockedStatus: 'sedang_diproses',
  },
  resolved: {
    eyebrow: 'Dokumentasi Tuntas',
    title: 'Arsip Laporan Selesai',
    description:
      'Daftar laporan permasalahan lingkungan yang telah selesai ditindaklanjuti.',
    lockedStatus: 'selesai',
  },
}

export interface AdminDashboardPageProps {
  view?: AdminView
}

function AdminDashboardPage({ view = 'dashboard' }: AdminDashboardPageProps) {
  const {
    reports,
    categories,
    activities,
    counts,
    onInspectReport,
    onSelectReportId,
    onQuickVerifyRequest,
    onAddCategory,
    onDeleteCategory,
  } = useOutletContext<AdminOutletContext>()

  const [confirmDeleteCat, setConfirmDeleteCat] =
    useState<AdminCategory | null>(null)

  const {
    register: registerCategory,
    handleSubmit: handleCategorySubmit,
    reset: resetCategoryForm,
    formState: { errors: catErrors },
  } = useForm<AdminCategorySchemaValues>({
    resolver: zodResolver(adminCategorySchema),
    defaultValues: { name: '', description: '' },
  })

  if (view === 'categories') {
    const handleCreateCategory = (data: AdminCategorySchemaValues) => {
      onAddCategory(data)
      resetCategoryForm()
    }

    return (
      <div className="space-y-6">
        <div>
          <p className="text-eyebrow text-teal">Master Data Pengaduan</p>
          <h1 className="heading-1 mt-0.5">Manajemen Kategori Laporan</h1>
          <p className="text-body text-muted mt-1 max-w-2xl">
            Kelola daftar kategori permasalahan fasilitas umum pada sesi simulasi
            UI sebelum dihubungkan ke backend API.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            id="admin-add-category-form"
            noValidate
            onSubmit={handleCategorySubmit(handleCreateCategory)}
            className="lg:col-span-5 card p-5 sm:p-6 space-y-4"
          >
            <h2 className="heading-3">Tambah Kategori Baru (Simulasi)</h2>

            <div className="form-group">
              <label htmlFor="admin-cat-name" className="form-label">
                Nama Kategori <span className="form-required">*</span>
              </label>
              <input
                id="admin-cat-name"
                type="text"
                aria-invalid={Boolean(catErrors.name)}
                placeholder="Contoh: Rambu & Marka Jalan"
                className={`input-field ${catErrors.name ? 'input-error' : ''}`}
                {...registerCategory('name')}
              />
              {catErrors.name && (
                <p role="alert" className="form-error">
                  {catErrors.name.message}
                </p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="admin-cat-desc" className="form-label">
                Deskripsi Cakupan <span className="form-required">*</span>
              </label>
              <textarea
                id="admin-cat-desc"
                rows={3}
                aria-invalid={Boolean(catErrors.description)}
                placeholder="Jelaskan contoh permasalahan yang termasuk dalam kategori ini..."
                className={`textarea-field ${catErrors.description ? 'input-error' : ''}`}
                {...registerCategory('description')}
              />
              {catErrors.description && (
                <p role="alert" className="form-error">
                  {catErrors.description.message}
                </p>
              )}
            </div>

            <button
              id="admin-submit-category-btn"
              type="submit"
              className="btn btn-primary btn-block"
            >
              + Simpan Kategori
            </button>
          </form>

          <div className="lg:col-span-7 card divide-y divide-line">
            {categories.map((cat) => {
              const usedCount = reports.filter(
                (r) => r.categorySlug === cat.id,
              ).length

              return (
                <div
                  key={cat.id}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h3 className="heading-4">{cat.name}</h3>
                      <span className="badge badge-neutral">
                        {usedCount} laporan
                      </span>
                    </div>
                    <p className="text-body-sm text-muted">{cat.description}</p>
                  </div>

                  {usedCount === 0 && (
                    <button
                      id={`delete-cat-btn-${cat.id}`}
                      type="button"
                      onClick={() => setConfirmDeleteCat(cat)}
                      className="btn btn-outline btn-sm text-danger border-danger/35 hover:bg-danger-soft shrink-0 self-start sm:self-center"
                    >
                      Hapus
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {confirmDeleteCat && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/50">
            <div
              role="alertdialog"
              aria-modal="true"
              className="card p-6 max-w-md w-full shadow-modal space-y-4"
            >
              <h2 className="heading-3">Hapus Kategori?</h2>
              <p className="text-body-sm text-muted">
                Kategori <strong>{confirmDeleteCat.name}</strong> akan dihapus
                dari sesi pratinjau ini.
              </p>
              <div className="flex justify-end gap-2.5">
                <button
                  id="cancel-del-cat-btn"
                  type="button"
                  onClick={() => setConfirmDeleteCat(null)}
                  className="btn btn-outline btn-sm"
                >
                  Batal
                </button>
                <button
                  id="confirm-del-cat-btn"
                  type="button"
                  onClick={() => {
                    onDeleteCategory(confirmDeleteCat.id)
                    setConfirmDeleteCat(null)
                  }}
                  className="btn btn-danger btn-sm"
                >
                  Ya, Hapus
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    )
  }

  if (view === 'settings') {
    return (
      <div className="space-y-6">
        <div>
          <p className="text-eyebrow text-teal">Konfigurasi Sistem</p>
          <h1 className="heading-1 mt-0.5">
            Pengaturan &amp; Kebijakan Moderasi
          </h1>
          <p className="text-body text-muted mt-1 max-w-2xl">
            Ringkasan aturan operasional dan keamanan sesuai spesifikasi PRD
            LaporWarga (Mode Pratinjau UI).
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <article className="card p-6 space-y-3">
            <span className="badge badge-verified">
              <span className="badge-dot" aria-hidden="true" />
              Aturan Publikasi
            </span>
            <h2 className="heading-3">Moderasi Sebelum Tayang Publik</h2>
            <p className="text-body-sm text-muted leading-relaxed">
              Setiap laporan warga yang baru masuk berstatus awal{' '}
              <strong>Menunggu Verifikasi</strong> dan wajib diperiksa admin
              sebelum tampil pada halaman daftar laporan publik.
            </p>
          </article>

          <article className="card p-6 space-y-3">
            <span className="badge badge-resolved">
              <span className="badge-dot" aria-hidden="true" />
              Keamanan &amp; Privasi
            </span>
            <h2 className="heading-3">Perlindungan Data Pribadi &amp; Akses</h2>
            <p className="text-body-sm text-muted leading-relaxed">
              Nama dan email pelapor hanya dapat diakses oleh pengelola resmi
              untuk keperluan verifikasi dan tidak pernah diekspos pada daftar
              laporan publik.
            </p>
          </article>
        </div>
      </div>
    )
  }

  const meta = VIEW_METADATA[view] ?? VIEW_METADATA.dashboard
  const isMainDashboard = view === 'dashboard'

  return (
    <div className="space-y-8">
      <section className="space-y-1.5">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="text-eyebrow text-teal">{meta.eyebrow}</p>
          <span className="badge badge-neutral">Data Dummy Terpisah</span>
        </div>
        <h1 className="heading-1">{meta.title}</h1>
        <p className="text-body text-muted max-w-3xl">{meta.description}</p>
      </section>

      {isMainDashboard && (
        <section aria-label="Ringkasan Statistik Laporan Admin">
          <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-5 gap-4">
            <DashboardStatCard
              label="Total Laporan"
              value={counts.total}
              subtitle="Seluruh data dummy"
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
      )}

      {isMainDashboard && (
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
      )}

      <section
        aria-labelledby="admin-table-section-heading"
        className="space-y-4"
      >
        {isMainDashboard && (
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
        )}

        <AdminReportsTable
          key={view}
          reports={reports}
          categories={categories}
          lockedStatus={meta.lockedStatus}
          onInspectReport={onInspectReport}
          onQuickVerifyRequest={onQuickVerifyRequest}
        />
      </section>
    </div>
  )
}

export default AdminDashboardPage
