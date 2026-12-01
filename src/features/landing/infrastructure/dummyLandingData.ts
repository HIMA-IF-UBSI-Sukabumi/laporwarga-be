import type {
  HowItWorksStep,
  LandingStatItem,
} from '@/features/landing/domain/landing.types'
import { DUMMY_PUBLIC_REPORTS } from '@/features/reports/infrastructure/dummyReportsData'

export const DUMMY_RECENT_REPORTS = DUMMY_PUBLIC_REPORTS.slice(0, 3)

const totalDummy = DUMMY_PUBLIC_REPORTS.length
const diprosesDummy = DUMMY_PUBLIC_REPORTS.filter(
  (item) => item.status === 'sedang_diproses',
).length
const selesaiDummy = DUMMY_PUBLIC_REPORTS.filter(
  (item) => item.status === 'selesai',
).length

export const DUMMY_SUMMARY_STATS: LandingStatItem[] = [
  {
    id: 'stat-total',
    label: 'Total Laporan (Contoh Dummy)',
    value: String(totalDummy),
    accentClass: 'text-navy',
    note: 'Jumlah seluruh item contoh simulasi UI (belum terhubung database).',
  },
  {
    id: 'stat-diproses',
    label: 'Sedang Diproses (Contoh Dummy)',
    value: String(diprosesDummy),
    accentClass: 'text-teal',
    note: 'Contoh laporan dummy yang sedang dalam tahap penanganan.',
  },
  {
    id: 'stat-selesai',
    label: 'Selesai (Contoh Dummy)',
    value: String(selesaiDummy),
    accentClass: 'text-success',
    note: 'Contoh laporan dummy yang berstatus selesai ditindaklanjuti.',
  },
]

export const HOW_IT_WORKS_STEPS: HowItWorksStep[] = [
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
