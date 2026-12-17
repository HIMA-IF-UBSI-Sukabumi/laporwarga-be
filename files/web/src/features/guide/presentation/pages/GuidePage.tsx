import { Link } from 'react-router-dom'
import { REPORT_STATUS } from '@/shared/config/designTokens'
import type { ReportStatus } from '@/shared/types/common'
import SectionHeader from '@/shared/ui/SectionHeader'
import StatusBadge from '@/shared/ui/StatusBadge'

const REPORTING_STEPS = [
  {
    step: '01',
    title: 'Masuk atau Daftar Akun Warga',
    description:
      'Gunakan akun LaporWarga untuk mengirim laporan. Identitas akun menjaga keabsahan aduan sekaligus memungkinkan Anda memantau progres penanganan di dashboard pribadi.',
  },
  {
    step: '02',
    title: 'Lengkapi Detail, Foto Bukti, dan Lokasi',
    description:
      'Tulis judul yang spesifik, pilih kategori infrastruktur yang sesuai, unggah foto kondisi lapangan yang jelas, lalu tandai alamat atau koordinat lokasi.',
  },
  {
    step: '03',
    title: 'Verifikasi dan Penanganan Pengelola',
    description:
      'Pengelola lingkungan memeriksa kelengkapan bukti dan lokasi. Laporan yang valid akan dipublikasikan ke daftar warga dan dijadwalkan penanganannya.',
  },
  {
    step: '04',
    title: 'Pantau Status Hingga Selesai',
    description:
      'Setiap pembaruan status dan catatan petugas tercatat pada lini masa laporan sehingga warga dapat melihat perkembangan perbaikan secara terbuka.',
  },
] as const

const PHOTO_TIPS = [
  'Ambil foto pada kondisi cahaya yang cukup agar kerusakan terlihat jelas.',
  'Sertakan patokan sekitar (persimpangan gang, nomor rumah, atau tiang) dalam bingkai foto atau keterangan lokasi.',
  'Hindari memotret wajah warga secara dekat atau informasi pribadi yang tidak relevan dengan fasilitas umum.',
  'Gunakan format JPG, PNG, atau WebP dengan ukuran sesuai batas formulir.',
] as const

const ORDERED_STATUSES: ReportStatus[] = [
  'menunggu_verifikasi',
  'diverifikasi',
  'sedang_diproses',
  'selesai',
  'ditolak',
]

const GUIDE_FAQS = [
  {
    question: 'Apakah nama dan email pelapor ditampilkan ke publik?',
    answer:
      'Tidak. Halaman publik hanya menampilkan judul, kategori, foto bukti, lokasi fasilitas umum, dan lini masa penanganan. Nama serta email pelapor hanya dapat dilihat oleh pemilik akun dan pengelola resmi.',
  },
  {
    question: 'Mengapa laporan bisa berstatus Ditolak?',
    answer:
      'Laporan dapat ditolak apabila foto bukti tidak jelas, lokasi tidak dapat diidentifikasi, laporan merupakan duplikasi dari aduan yang sudah ditangani, atau objek yang dilaporkan bukan fasilitas umum.',
  },
  {
    question: 'Apakah saya harus membuat akun untuk melihat laporan warga?',
    answer:
      'Tidak. Siapa pun dapat membuka halaman Jelajahi Laporan untuk melihat aduan publik yang sudah terverifikasi. Akun hanya diperlukan saat Anda ingin mengirim laporan baru atau memantau riwayat laporan pribadi.',
  },
] as const

function GuidePage() {
  return (
    <div className="flex flex-col flex-1 bg-canvas">
      <section className="bg-surface border-b border-line py-10 sm:py-12">
        <div className="lw-container max-w-5xl flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-2.5">
            <p className="text-eyebrow text-teal">Panduan Pelaporan Warga</p>
            <h1 className="heading-1">
              Cara Menyampaikan Laporan yang Jelas dan Terverifikasi
            </h1>
            <p className="text-body text-muted">
              Ikuti panduan singkat ini agar aduan kerusakan jalan, lampu
              penerangan, drainase, sampah, atau fasilitas umum dapat segera
              diproses oleh pengelola lingkungan.
            </p>
          </div>

          <Link
            id="guide-header-create-btn"
            to="/buat-laporan"
            className="btn btn-primary shrink-0"
          >
            Buat Laporan Sekarang
          </Link>
        </div>
      </section>

      <section
        aria-labelledby="guide-steps-heading"
        className="lw-section border-b border-line"
      >
        <div className="lw-container max-w-5xl space-y-8">
          <SectionHeader
            headingId="guide-steps-heading"
            eyebrow="Alur Pelaporan"
            title="Empat Tahapan Penanganan Aduan"
            description="Setiap laporan melewati proses verifikasi terstruktur sebelum ditindaklanjuti di lapangan."
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {REPORTING_STEPS.map((item) => (
              <article
                key={item.step}
                className="card p-6 flex items-start gap-4"
              >
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-navy text-white text-sm font-bold tabular-nums shrink-0">
                  {item.step}
                </span>
                <div className="space-y-1.5">
                  <h3 className="heading-3">{item.title}</h3>
                  <p className="text-body-sm text-muted leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        aria-labelledby="guide-status-heading"
        className="lw-section bg-surface border-b border-line"
      >
        <div className="lw-container max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-2">
              <p className="text-eyebrow text-teal">Kualitas Bukti</p>
              <h2 id="guide-tips-heading" className="heading-1">
                Tips Foto &amp; Lokasi yang Valid
              </h2>
              <p className="text-body-sm text-muted">
                Bukti visual dan lokasi yang akurat mempercepat pemeriksaan oleh
                petugas di lapangan.
              </p>
            </div>

            <ul className="space-y-3 text-body-sm text-ink-secondary">
              {PHOTO_TIPS.map((tip) => (
                <li
                  key={tip}
                  className="p-3.5 rounded-md bg-canvas border border-line flex items-start gap-3"
                >
                  <span
                    aria-hidden="true"
                    className="w-2 h-2 rounded-full bg-teal mt-1.5 shrink-0"
                  />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <div className="space-y-2">
              <p className="text-eyebrow text-teal">Keterangan Status</p>
              <h2 id="guide-status-heading" className="heading-1">
                Arti Lima Status Laporan
              </h2>
            </div>

            <div className="card divide-y divide-line">
              {ORDERED_STATUSES.map((statusKey) => {
                const config = REPORT_STATUS[statusKey]
                return (
                  <div
                    key={statusKey}
                    className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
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
          </div>
        </div>
      </section>

      <section aria-labelledby="guide-faq-heading" className="lw-section">
        <div className="lw-container max-w-5xl space-y-8">
          <SectionHeader
            headingId="guide-faq-heading"
            eyebrow="Pertanyaan Umum"
            title="Hal yang Sering Ditanyakan"
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {GUIDE_FAQS.map((faq) => (
              <article key={faq.question} className="card p-6 space-y-2.5">
                <h3 className="heading-3">{faq.question}</h3>
                <p className="text-body-sm text-muted leading-relaxed">
                  {faq.answer}
                </p>
              </article>
            ))}
          </div>

          <div className="card-navy p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="space-y-1.5">
              <h2 className="heading-2 text-white">
                Siap menyampaikan laporan lingkungan?
              </h2>
              <p className="text-body-sm text-white/80">
                Pastikan Anda telah menyiapkan foto kondisi lapangan dan alamat
                lokasi yang jelas.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                id="guide-bottom-create-btn"
                to="/buat-laporan"
                className="btn btn-primary"
              >
                Buat Laporan
              </Link>
              <Link
                id="guide-bottom-explore-btn"
                to="/laporan"
                className="btn btn-outline-on-dark"
              >
                Lihat Daftar Laporan
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default GuidePage
