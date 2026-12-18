# LaporWarga FE

**LaporWarga** adalah aplikasi web pelaporan kerusakan infrastruktur dan fasilitas umum lingkungan (jalan rusak, lampu penerangan jalan, drainase, sampah, dan fasilitas umum) secara digital, terstruktur, dan transparan.

Repositori ini merupakan sisi **Frontend** berbasis React 19, TypeScript, dan Tailwind CSS v4 dengan pendekatan **Feature-Based Clean Architecture**.

---

## Fitur Utama

### 1. Halaman Publik (Tanpa Login)
- **Beranda (`/`)**: Ringkasan statistik laporan, kategori layanan, laporan terbaru yang telah diverifikasi, dan alur kerja pelaporan.
- **Jelajahi Laporan (`/laporan`)**: Pencarian judul, filter kategori, filter status publik, filter wilayah, serta server-side pagination.
- **Detail Laporan Publik (`/laporan/:id`)**: Foto bukti, deskripsi, lokasi, tanggapan pengelola, dan lini masa status. Identitas pribadi pelapor (nama & email) tidak pernah ditampilkan ke publik.
- **Panduan (`/panduan`) & Tentang (`/tentang`)**: Alur pelaporan 4 tahap, tips foto bukti, arti 5 status resmi laporan, serta informasi layanan dan kontak pengelola.

### 2. Portal Warga (Role `warga`)
- **Autentikasi (`/masuk`, `/daftar`)**: Login dan pendaftaran akun warga dengan validasi form (React Hook Form + Zod) dan penyimpanan sesi JWT via Zustand.
- **Buat Laporan (`/buat-laporan`)**: Formulir bertahap (Isi Formulir, Pratinjau, Konfirmasi) lengkap dengan unggah foto bukti dan pemilih titik lokasi.
- **Dashboard Warga (`/dashboard`)**: Ringkasan statistik laporan pribadi, filter & pencarian riwayat aduan (`/dashboard/laporan-saya`), detail laporan pribadi (`/dashboard/laporan-saya/:id`), serta profil akun (`/dashboard/profil`).

### 3. Panel Pengelola (Role `admin`)
- **Ringkasan Admin (`/admin`)**: Statistik 5 status laporan, grafik proporsi status, grafik sebaran kategori, riwayat aktivitas moderasi, dan tabel manajemen laporan.
- **Antrean & Moderasi Laporan (`/admin/laporan`, `/admin/menunggu-verifikasi`, `/admin/sedang-diproses`, `/admin/selesai`)**: Pencarian, filter kategori/status dengan server-side pagination, dan modal moderasi (verifikasi, proses, selesai, atau tolak dengan alasan).
- **Detail Laporan Admin (`/admin/laporan/:id`)**: Informasi lengkap termasuk identitas pelapor dan koordinat GPS untuk keperluan verifikasi lapangan.
- **Manajemen Kategori (`/admin/kategori`)**: Tambah, ubah, dan hapus kategori laporan.
- **Manajemen Pengguna (`/admin/pengguna`)**: Daftar pengguna terpaginasi, pencarian berdasarkan nama/email, tambah pengguna, ubah data/peran, dan hapus pengguna.
- **Pengaturan & Kebijakan (`/admin/pengaturan`)**: Informasi sesi admin aktif, pintasan pengelolaan, dan standar status moderasi.

---

## Tech Stack

| Kategori | Teknologi |
|---|---|
| Framework & Bahasa | React 19, TypeScript (`strict: true`), Vite 8 |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) |
| Routing | React Router DOM v7 (dengan route-level `React.lazy` & `Suspense`) |
| Server State | TanStack Query v5 (`@tanstack/react-query`) |
| Client State | Zustand v5 (`zustand` persist untuk sesi autentikasi) |
| HTTP Client | Axios (`axios` dengan request/response interceptor) |
| Form & Validasi | React Hook Form + Zod v4 (`@hookform/resolvers`) |
| Linter | Oxlint (`oxlint`) |

---

## Cara Menjalankan Proyek (Panduan Juri)

### Prasyarat
1. **Node.js** (disarankan versi 20 LTS atau lebih baru) dan **npm**.
2. **Backend REST API LaporWarga** aktif (default berjalan di `http://localhost:8080`).

### Langkah Instalasi & Menjalankan

1. **Clone repositori dan masuk ke folder proyek:**
   ```bash
   git clone <url-repositori>
   cd laporwarga-fe
   ```

2. **Pasang seluruh dependensi:**
   ```bash
   npm install
   ```

3. **Konfigurasi environment variable:**
   Salin file `.env.example` menjadi `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
   Isi default di `.env.example`:
   ```env
   VITE_API_BASE_URL=http://localhost:8080/api
   ```
   > **Catatan Proxy Dev:** Pada `vite.config.ts`, Vite dev server juga sudah menyediakan proxy untuk path `/api` dan `/uploads` ke `http://localhost:8080`. Jika `VITE_API_BASE_URL` dikosongkan, `axiosClient` otomatis memakai prefix `/api`.

4. **Jalankan server pengembangan:**
   ```bash
   npm run dev
   ```
   Aplikasi dapat diakses melalui browser di `http://localhost:5173`.

---

## Perintah Verifikasi & Build

Gunakan perintah berikut untuk memeriksa tipe TypeScript, linting, dan build produksi:

```bash
npm run typecheck   # Memeriksa tipe TypeScript (tsc --noEmit)
npm run lint        # Menjalankan linter oxlint
npm run build       # Membuat bundle produksi di folder dist/
npm run preview     # Menjalankan pratinjau hasil build produksi
```

---

## Struktur Direktori

Proyek menerapkan **Feature-Based Clean Architecture** dengan path alias `@/*` mengarah ke `./src/*`:

```text
src/
├── app/                 # Bootstrap aplikasi, router (App.tsx), dan design tokens (index.css)
├── assets/              # Aset statis (.svg)
├── shared/              # Modul bersama lintas fitur
│   ├── api/             # axiosClient, queryClient, shared categories query
│   ├── config/          # designTokens, status mapping, dan konfigurasi navigasi
│   ├── layout/          # MainLayout, Navbar, Footer
│   ├── store/           # Global UI store (Zustand)
│   ├── types/           # Tipe bersama (ReportStatus, PaginationMeta, PaginatedResponse)
│   ├── ui/              # Komponen UI reusable (Pagination, StatusBadge, EmptyState, dll.)
│   └── utils/           # Utilitas bersama (dateFormatter)
└── features/            # Modul fitur mandiri (domain, application, infrastructure, presentation)
    ├── about/           # Halaman Tentang Layanan
    ├── admin-dashboard/ # Panel admin, moderasi, kategori, pengguna, pengaturan
    ├── auth/            # Autentikasi (login, register, logout, route guards)
    ├── guide/           # Halaman Panduan Pelaporan
    ├── landing/         # Halaman Beranda publik
    ├── reports/         # Jelajahi, detail publik, dan buat laporan
    └── user-dashboard/  # Dashboard, riwayat, detail pribadi, dan profil warga
```

---

## Peta Rute & Proteksi Akses

| Rute | Akses | Keterangan |
|---|---|---|
| `/`, `/laporan`, `/laporan/:id`, `/panduan`, `/tentang`, `/buat-laporan` | Publik | Dapat diakses tanpa login (pengiriman laporan memerlukan sesi login) |
| `/masuk`, `/daftar` | Tamu (`GuestOnlyRoute`) | Otomatis dialihkan ke dashboard jika sudah login |
| `/dashboard`, `/dashboard/laporan-saya`, `/dashboard/laporan-saya/:id`, `/dashboard/profil` | Warga (`ProtectedRoute`) | Wajib login |
| `/admin`, `/admin/laporan`, `/admin/laporan/:id`, `/admin/menunggu-verifikasi`, `/admin/sedang-diproses`, `/admin/selesai`, `/admin/kategori`, `/admin/pengguna`, `/admin/pengaturan` | Admin (`ProtectedRoute`) | Wajib login dengan role `admin` |

---

## Dokumentasi Tambahan

- [ARCHITECTURE.md](./ARCHITECTURE.md): Detail Feature-Based Clean Architecture dan alur ketergantungan antar-layer.
- [INFRASTRUCTURE.md](./INFRASTRUCTURE.md): Konfigurasi Axios, TanStack Query, Zustand, dan kontrak endpoint API.
- [PRD.md](./PRD.md): Product Requirements Document.
- [PLAN.md](./PLAN.md): Roadmap pengembangan.
- [AGENTS.md](./AGENTS.md): Panduan standar kode dan verifikasi proyek.
