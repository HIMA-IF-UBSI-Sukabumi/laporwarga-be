import type { ReportStatus } from '@/shared/types/common'

/**
 * LaporWarga Design System Tokens & Status Mapping
 * Sinkron 1:1 dengan CSS Variables dan Tailwind CSS v4 @theme pada src/app/index.css
 */

export const COLORS = {
  navy: '#173B57',
  teal: '#168C83',
  background: '#F7F9FC',
  surface: '#FFFFFF',
  text: '#202B38',
  muted: '#718096',
  success: '#16865B',
  warning: '#D99A2B',
  danger: '#D94B4B',
} as const

export interface ReportStatusConfig {
  key: ReportStatus
  label: string
  badgeClass: string
  dotColor: string
  description: string
}

export const REPORT_STATUS: Record<ReportStatus, ReportStatusConfig> = {
  menunggu_verifikasi: {
    key: 'menunggu_verifikasi',
    label: 'Menunggu Verifikasi',
    badgeClass: 'badge badge-pending',
    dotColor: '#D99A2B',
    description:
      'Laporan baru diterima dan menunggu pemeriksaan kelengkapan oleh admin.',
  },
  diverifikasi: {
    key: 'diverifikasi',
    label: 'Diverifikasi',
    badgeClass: 'badge badge-verified',
    dotColor: '#173B57',
    description:
      'Bukti dan lokasi valid; laporan telah dipublikasikan ke daftar warga.',
  },
  sedang_diproses: {
    key: 'sedang_diproses',
    label: 'Sedang Diproses',
    badgeClass: 'badge badge-processing',
    dotColor: '#168C83',
    description:
      'Petugas atau pengelola lingkungan sedang melakukan penanganan di lapangan.',
  },
  selesai: {
    key: 'selesai',
    label: 'Selesai',
    badgeClass: 'badge badge-resolved',
    dotColor: '#16865B',
    description:
      'Perbaikan fasilitas umum telah tuntas dilaksanakan dan terdokumentasi.',
  },
  ditolak: {
    key: 'ditolak',
    label: 'Ditolak',
    badgeClass: 'badge badge-rejected',
    dotColor: '#D94B4B',
    description:
      'Laporan tidak memenuhi syarat verifikasi disertai catatan alasan admin.',
  },
}

export const ALL_STATUS_FILTER_OPTIONS = [
  { value: 'all', label: 'Semua Status' },
  { value: 'menunggu_verifikasi', label: 'Menunggu Verifikasi' },
  { value: 'diverifikasi', label: 'Diverifikasi' },
  { value: 'sedang_diproses', label: 'Sedang Diproses' },
  { value: 'selesai', label: 'Selesai' },
  { value: 'ditolak', label: 'Ditolak' },
] as const

export const PUBLIC_STATUS_FILTER_OPTIONS = [
  { value: 'all', label: 'Semua Status Publik' },
  { value: 'diverifikasi', label: 'Diverifikasi' },
  { value: 'sedang_diproses', label: 'Sedang Diproses' },
  { value: 'selesai', label: 'Selesai' },
] as const
