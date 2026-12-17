import { Link } from 'react-router-dom'
import heroIllustration from '@/assets/hero-neighborhood.svg'
import {
  useLandingCategories,
  useLandingStats,
} from '@/features/landing/application/useLandingData'
import type { HowItWorksStep } from '@/features/landing/domain/landing.types'
import CategoryCard from '@/features/landing/presentation/components/CategoryCard'
import { useExploreReports } from '@/features/reports/application/useExploreReports'
import ReportCard from '@/features/reports/presentation/components/ReportCard'
import ReportGridSkeleton from '@/features/reports/presentation/components/ReportGridSkeleton'
import SectionHeader from '@/shared/ui/SectionHeader'

const HOW_IT_WORKS_STEPS: HowItWorksStep[] = [
  {
    stepNumber: '01',
    title: 'Buat Laporan',
    description:
      'Ambil foto kondisi fasilitas yang bermasalah, pilih kategori yang sesuai, tuliskan deskripsi singkat, dan tandai lokasi kejadian.',
  },
  {
    stepNumber: '02',
    title: 'Verifikasi',
    description:
      'Admin pengelola memeriksa kelengkapan informasi dan bukti foto agar laporan terverifikasi sebelum ditampilkan ke daftar publik.',
  },
  {
    stepNumber: '03',
    title: 'Tindak Lanjut',
    description:
      'Pengelola memperbarui perkembangan status pengerjaan beserta catatan tanggapan secara transparan hingga masalah selesai.',
  },
]

function HomePage() {
  const statsQuery = useLandingStats()
  const categoriesQuery = useLandingCategories()
  const recentQuery = useExploreReports({ page: 1, limit: 3 })

  const stats = statsQuery.data ?? []
  const categories = categoriesQuery.data ?? []
  const recentReports = recentQuery.data?.data ?? []

  return (
    <div className="flex flex-col bg-canvas">
      <section className="bg-navy text-white py-12 sm:py-16 lg:py-20 border-b border-navy-900">
        <div className="lw-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-5">
              <p className="text-eyebrow text-teal-200">
                Platform Pengaduan Infrastruktur &amp; Fasilitas Umum
              </p>

              <h1 className="heading-hero text-white">
                Lingkungan Lebih Baik Dimulai dari Laporanmu.
              </h1>

              <p className="text-body-lg text-white/82 max-w-xl">
                Sampaikan keluhan jalan rusak, lampu jalan padam, drainase
                tersumbat, hingga tumpukan sampah secara digital dilengkapi foto
                bukti dan lokasi agar ditindaklanjuti secara transparan.
              </p>

              <div className="pt-2 flex flex-col xs:flex-row flex-wrap items-stretch xs:items-center gap-3">
                <Link
                  id="hero-cta-buat-laporan"
                  to="/buat-laporan"
                  className="btn btn-primary btn-lg"
                >
                  Buat Laporan
                </Link>

                <Link
                  id="hero-cta-jelajahi-laporan"
                  to="/laporan"
                  className="btn btn-outline-on-dark btn-lg"
                >
                  Jelajahi Laporan
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-xl overflow-hidden bg-surface/95 p-2 border border-white/15">
                <img
                  src={heroIllustration}
                  fetchPriority="high"
                  alt="Ilustrasi lingkungan masyarakat yang bersih dengan jalan terawat, lampu penerangan jalan aktif, dan fasilitas umum tertata"
                  className="w-full h-auto rounded-lg block"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        id="statistik-laporan"
        aria-labelledby="heading-statistik"
        className="py-10 sm:py-12 border-b border-line bg-surface"
      >
        <div className="lw-container space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <p className="text-eyebrow text-teal">Ringkasan Pantauan</p>
              <h2 id="heading-statistik" className="heading-2 mt-1">
                Statistik Penanganan Laporan
              </h2>
            </div>
            {statsQuery.isLoading && (
              <p className="text-body-sm text-muted">Memuat statistik...</p>
            )}
            {statsQuery.isError && (
              <p className="text-body-sm text-muted">
                Statistik belum dapat dimuat.
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-line border border-line rounded-xl bg-canvas">
            {stats.map((stat) => (
              <div key={stat.id} className="p-6 space-y-1.5">
                <p className="text-sm font-semibold text-muted">{stat.label}</p>
                <p className={`stat-value ${stat.accentClass}`}>{stat.value}</p>
                {stat.note && (
                  <p className="text-xs text-muted pt-1">{stat.note}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        id="kategori-laporan"
        aria-labelledby="heading-kategori"
        className="lw-section border-b border-line"
      >
        <div className="lw-container space-y-8">
          <SectionHeader
            headingId="heading-kategori"
            eyebrow="Cakupan Layanan"
            title="Kategori Permasalahan Lingkungan"
            description="Pilih jenis kendala fasilitas umum yang dapat dilaporkan warga agar pengelola lingkungan lebih mudah mendata dan menindaklanjuti."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((category) => (
              <CategoryCard key={category.id} category={category} />
            ))}
          </div>
        </div>
      </section>

      <section
        id="laporan-terbaru"
        aria-labelledby="heading-laporan-terbaru"
        className="lw-section bg-surface border-b border-line"
      >
        <div className="lw-container space-y-8">
          <SectionHeader
            headingId="heading-laporan-terbaru"
            eyebrow="Transparansi Publik"
            title="Laporan Terbaru Masyarakat"
            description="Laporan warga yang telah diverifikasi, lengkap dengan foto bukti, kategori, lokasi, dan status penanganan terkini."
            action={
              <Link
                id="recent-reports-view-all"
                to="/laporan"
                className="btn btn-outline"
              >
                Lihat Semua Laporan
              </Link>
            }
          />

          {recentQuery.isLoading ? (
            <ReportGridSkeleton count={3} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recentReports.map((report) => (
                <ReportCard key={report.id} report={report} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section
        id="cara-kerja"
        aria-labelledby="heading-cara-kerja"
        className="lw-section border-b border-line"
      >
        <div className="lw-container space-y-8">
          <SectionHeader
            headingId="heading-cara-kerja"
            eyebrow="Panduan Singkat"
            title="Cara Kerja LaporWarga"
            description="Tiga tahapan sederhana agar setiap laporan masyarakat terdokumentasi rapi dan tidak tercecer."
            action={
              <Link
                id="how-it-works-guide-btn"
                to="/panduan"
                className="btn btn-outline"
              >
                Baca Panduan Lengkap
              </Link>
            }
          />

          <ol className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-line bg-surface border border-line rounded-xl">
            {HOW_IT_WORKS_STEPS.map((step) => (
              <li key={step.stepNumber} className="p-6 sm:p-7 space-y-3">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-navy text-white text-sm font-bold tabular-nums">
                  {step.stepNumber}
                </span>
                <div className="space-y-1.5">
                  <h3 className="heading-3">{step.title}</h3>
                  <p className="text-body-sm text-muted leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="heading-bottom-cta" className="lw-section">
        <div className="lw-container">
          <div className="card-navy p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-2xl space-y-2.5">
              <p className="text-eyebrow text-teal-200">Partisipasi Warga</p>
              <h2 id="heading-bottom-cta" className="heading-1 text-white">
                Temukan kerusakan fasilitas umum di sekitar Anda?
              </h2>
              <p className="text-body text-white/80">
                Dokumentasikan sekarang melalui LaporWarga agar pengelola
                lingkungan dapat segera memeriksa dan menjadwalkan tindak lanjut
                secara terukur.
              </p>
            </div>

            <div className="flex flex-col xs:flex-row flex-wrap items-stretch xs:items-center gap-3 shrink-0">
              <Link
                id="bottom-cta-buat-laporan"
                to="/buat-laporan"
                className="btn btn-primary btn-lg"
              >
                Buat Laporan Sekarang
              </Link>
              <Link
                id="bottom-cta-jelajahi"
                to="/laporan"
                className="btn btn-outline-on-dark btn-lg"
              >
                Jelajahi Laporan
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default HomePage
