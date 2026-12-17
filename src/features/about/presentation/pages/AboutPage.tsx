import { Link } from 'react-router-dom'
import {
  CONTACT_MANAGER_INFO,
  SERVICE_INFORMATION,
} from '@/shared/config/navigation'
import SectionHeader from '@/shared/ui/SectionHeader'

const SERVICE_PRINCIPLES = [
  {
    title: 'Terbuka untuk Publik',
    description:
      'Laporan yang lolos verifikasi dapat dilihat bersama pada daftar laporan publik sehingga warga mengetahui kendala lingkungan yang sedang ditangani.',
  },
  {
    title: 'Privasi Pelapor Terjaga',
    description:
      'Nama lengkap dan alamat email pelapor tidak pernah ditampilkan pada halaman publik. Data kontak hanya digunakan oleh pengelola untuk verifikasi tindak lanjut.',
  },
  {
    title: 'Tercatat & Terukur',
    description:
      'Setiap aduan memiliki nomor tiket unik dan lini masa perubahan status dari tahap penerimaan, verifikasi, penanganan petugas, hingga selesai.',
  },
] as const

function AboutPage() {
  return (
    <div className="flex flex-col flex-1 bg-canvas">
      <section className="bg-navy text-white py-12 sm:py-16 border-b border-navy-900">
        <div className="lw-container max-w-5xl space-y-4">
          <p className="text-eyebrow text-teal-200">Profil Layanan</p>
          <h1 className="heading-hero text-white max-w-3xl">
            Tentang Platform LaporWarga
          </h1>
          <p className="text-body-lg text-white/82 max-w-2xl">
            LaporWarga adalah layanan pelaporan digital untuk mencatat,
            memverifikasi, dan memantau perbaikan kerusakan infrastruktur serta
            fasilitas umum lingkungan secara tertib.
          </p>
        </div>
      </section>

      <section
        aria-labelledby="about-principles-heading"
        className="lw-section border-b border-line"
      >
        <div className="lw-container max-w-5xl space-y-8">
          <SectionHeader
            headingId="about-principles-heading"
            eyebrow="Prinsip Kerja"
            title="Mengapa LaporWarga Dibangun"
            description="Menyatukan pelaporan warga ke dalam satu alur yang rapi agar tidak ada keluhan yang tercecer atau sulit dipantau."
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {SERVICE_PRINCIPLES.map((item) => (
              <article key={item.title} className="card p-6 space-y-2.5">
                <h3 className="heading-3 text-navy">{item.title}</h3>
                <p className="text-body-sm text-muted leading-relaxed">
                  {item.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        aria-labelledby="about-service-heading"
        className="lw-section bg-surface border-b border-line"
      >
        <div className="lw-container max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card p-6 sm:p-7 space-y-5">
            <div className="space-y-1.5">
              <p className="text-eyebrow text-teal">Operasional</p>
              <h2 id="about-service-heading" className="heading-2">
                Informasi Layanan
              </h2>
            </div>

            <dl className="divide-y divide-line">
              {SERVICE_INFORMATION.map((info) => (
                <div
                  key={info.label}
                  className="py-3 first:pt-0 last:pb-0 space-y-0.5"
                >
                  <dt className="text-xs font-semibold text-muted">
                    {info.label}
                  </dt>
                  <dd className="text-body-sm font-medium text-ink">
                    {info.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="card p-6 sm:p-7 space-y-5">
            <div className="space-y-1.5">
              <p className="text-eyebrow text-teal">Sekretariat</p>
              <h2 className="heading-2">Kontak Pengelola Resmi</h2>
            </div>

            <dl className="divide-y divide-line">
              {CONTACT_MANAGER_INFO.map((contact) => (
                <div
                  key={contact.label}
                  className="py-3 first:pt-0 last:pb-0 space-y-0.5"
                >
                  <dt className="text-xs font-semibold text-muted">
                    {contact.label}
                  </dt>
                  <dd className="text-body-sm font-medium text-ink">
                    {contact.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="lw-section">
        <div className="lw-container max-w-5xl">
          <div className="card p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="space-y-1.5">
              <h2 className="heading-2">Ingin Mempelajari Alur Pelaporan?</h2>
              <p className="text-body-sm text-muted">
                Lihat panduan pengisian formulir serta penjelasan status laporan
                warga.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                id="about-to-guide-btn"
                to="/panduan"
                className="btn btn-outline"
              >
                Buka Panduan
              </Link>
              <Link
                id="about-to-create-btn"
                to="/buat-laporan"
                className="btn btn-primary"
              >
                Buat Laporan
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default AboutPage
