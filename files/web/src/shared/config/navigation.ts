/**
 * Konfigurasi rute navigasi dan informasi layanan resmi LaporWarga.
 * Hanya menggunakan rute internal aplikasi yang sah (tanpa link eksternal palsu).
 */

export interface NavLinkItem {
  id: string
  label: string
  to: string
  end?: boolean
}

export interface InfoItem {
  label: string
  value: string
}

export const MAIN_NAV_LINKS: NavLinkItem[] = [
  { id: 'beranda', label: 'Beranda', to: '/', end: true },
  { id: 'jelajahi-laporan', label: 'Jelajahi Laporan', to: '/laporan' },
  { id: 'panduan', label: 'Panduan', to: '/panduan' },
  { id: 'tentang', label: 'Tentang', to: '/tentang' },
]

export const AUTH_ACTION_LINKS = {
  login: { id: 'masuk', label: 'Masuk', to: '/masuk' },
  register: { id: 'daftar', label: 'Daftar Akun', to: '/daftar' },
  createReport: {
    id: 'buat-laporan',
    label: 'Buat Laporan',
    to: '/buat-laporan',
  },
  userDashboard: {
    id: 'dashboard',
    label: 'Dashboard Warga',
    to: '/dashboard',
  },
  adminDashboard: { id: 'admin', label: 'Dashboard Admin', to: '/admin' },
} as const satisfies Record<string, NavLinkItem>

export const FOOTER_NAV_LINKS: NavLinkItem[] = [
  ...MAIN_NAV_LINKS,
  AUTH_ACTION_LINKS.userDashboard,
  AUTH_ACTION_LINKS.adminDashboard,
  AUTH_ACTION_LINKS.login,
  AUTH_ACTION_LINKS.register,
  AUTH_ACTION_LINKS.createReport,
]

export const SERVICE_INFORMATION: InfoItem[] = [
  {
    label: 'Penerimaan Laporan Online',
    value: '24 Jam Setiap Hari',
  },
  {
    label: 'Jam Verifikasi Pengelola',
    value: 'Senin s.d. Jumat, 08.00 - 16.00 WIB',
  },
  {
    label: 'Kebijakan Publikasi',
    value: 'Moderasi & verifikasi sebelum tayang publik',
  },
  {
    label: 'Cakupan Infrastruktur',
    value: 'Jalan, Lampu Jalan, Drainase, Sampah & Fasum',
  },
]

export const CONTACT_MANAGER_INFO: InfoItem[] = [
  {
    label: 'Unit Pengelola',
    value: 'Sekretariat Pengelola Lingkungan LaporWarga',
  },
  {
    label: 'Saluran Pengaduan Resmi',
    value: 'Formulir Pelaporan Digital Terpadu',
  },
  {
    label: 'Pos Elektronik Pengelola',
    value: 'pengelola@laporwarga.id',
  },
  {
    label: 'Layanan Tatap Muka',
    value: 'Hari Kerja, 08.00 - 15.00 WIB',
  },
]
