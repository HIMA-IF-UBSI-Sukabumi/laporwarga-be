# LaporWarga

Aplikasi pelaporan masalah lingkungan & fasilitas publik berbasis web yang menggabungkan **NestJS** (Hexagonal Architecture + Drizzle ORM + PostgreSQL) sebagai backend dan **React + Vite + Tailwind CSS** sebagai frontend di belakang **Nginx** reverse proxy pada satu port.

---

## Tech Stack

- **Backend:** NestJS, TypeScript (ESM), Zod, Drizzle ORM, PostgreSQL 17, Swagger/OpenAPI
- **Frontend:** React, Vite, Tailwind CSS (`files/web/`)
- **Infrastructure:** Docker Compose, Nginx Reverse Proxy

---

## Project Structure

- `src/` — NestJS backend (Hexagonal Architecture, lihat [ARCHITECTURE.md](./ARCHITECTURE.md))
  - `src/modules/auth/` — Registrasi, login JWT, profil pengguna (`/api/auth`)
  - `src/modules/users/` — Manajemen pengguna oleh admin (`/api/users`)
  - `src/modules/category/` — Kategori laporan (`/api/categories`)
  - `src/modules/reports/` — Pelaporan warga & moderasi admin (`/api/reports`, `/api/admin`)
  - `src/modules/health/` — Health check (`/api/health`)
  - `src/shared/infrastructure/database/` — Drizzle schema, migrasi, `fresh.ts`, `seed.ts`, `seed-100.ts`
- `files/web/` — Frontend React + Vite + Tailwind
- `ops/` — Dockerfile & konfigurasi Nginx (local dan production)
- `docker-compose.local.yaml` — Stack development (`postgres`, `app`, `web`, `nginx`)
- `docker-compose.production.yaml` — Stack production (`postgres`, `app`, `web`)

---

## Quick Start (Docker)

1. Salin file environment:
   ```bash
   cp .env.example .env
   ```

2. Jalankan seluruh service:
   ```bash
   make serve
   # atau tanpa make:
   docker compose -f docker-compose.local.yaml -p laporwarga up -d --build
   ```

3. Jalankan migrasi dan seeder database:
   ```bash
   make db-migrate
   make db-seed-100   # disarankan untuk demo/testing (100 user, 6 kategori, 100 laporan)
   ```

4. Akses aplikasi:
   - **Frontend:** `http://localhost:8080/`
   - **API Base URL:** `http://localhost:8080/api`
   - **Swagger / OpenAPI Docs:** `http://localhost:8080/api/docs`
   - **Health Check:** `http://localhost:8080/api/health`

---

## Akun Demo & Data Seeder

Setelah menjalankan `make db-seed` atau `make db-seed-100`, akun berikut siap digunakan untuk login dan pengujian:

### 1. Seeder Default (`make db-seed`)
Mengisi **1 akun admin** dan **6 kategori default**:
- **Admin:** `admin@laporwarga.id` / `Admin123!` *(dapat diubah lewat `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_FULL_NAME` di `.env`)*
- **Kategori:** `jalan-rusak`, `lampu-jalan-mati`, `drainase-tersumbat`, `sampah-menumpuk`, `fasilitas-umum-rusak`, `lainnya`

### 2. Seeder Demo 100 Data (`make db-seed-100`)
Mengisi **100 user**, **6 kategori default**, **100 laporan** lengkap dengan foto & koordinat, serta **riwayat pembaruan status**:
- **Admin Utama:** `admin@laporwarga.id` / `Admin123!`
- **Admin Tambahan (4 akun):** `admin1@laporwarga.id` s.d. `admin4@laporwarga.id` / `Password123!`
- **Warga (95 akun):** `warga5@laporwarga.id` s.d. `warga99@laporwarga.id` / `Password123!`

> **Tips Pengujian Cepat:** Gunakan `admin@laporwarga.id` / `Admin123!` untuk menguji dashboard admin & moderasi laporan, dan `warga5@laporwarga.id` / `Password123!` untuk menguji alur pelaporan warga. Anda juga dapat mendaftar akun warga baru via halaman Register atau `POST /api/auth/register`.

---

## Database Commands

| Make Command (Docker) | NPM Script (Local) | Fungsi |
| :--- | :--- | :--- |
| `make db-migrate` | `npx drizzle-kit migrate` | Menjalankan migrasi skema database |
| `make db-fresh` | `npm run db:fresh` | Mengosongkan isi seluruh tabel (`TRUNCATE ... CASCADE`) |
| `make db-seed` | `npm run db:seed` | Menjalankan seeder default (admin + kategori) |
| `make db-seed-100` | `npm run db:seed:100` | Menjalankan seeder 100 user & 100 laporan |
| `make db-studio` | `npx drizzle-kit studio` | Membuka Drizzle Studio |

Contoh reset ulang database demo:
```bash
make db-fresh && make db-seed-100
```

---

## Ringkasan API Endpoints

Dokumentasi interaktif lengkap (request schema, query params, dan **Authorize** Bearer JWT) tersedia di **`http://localhost:8080/api/docs`**.

### Auth (`/api/auth`)
- `POST /api/auth/register` — Registrasi akun warga baru *(Public)*
- `POST /api/auth/login` — Login & dapatkan access token *(Public)*
- `GET /api/auth/me` — Profil pengguna yang sedang login *(Bearer)*
- `POST /api/auth/logout` — Keluar dari sesi *(Bearer)*

### Reports (`/api/reports`)
- `GET /api/reports` — Daftar laporan publik termoderasi (pagination, `search`, `category`, `status`, `area`) *(Public)*
- `GET /api/reports/stats` — Statistik laporan publik *(Public)*
- `GET /api/reports/:id` — Detail laporan publik *(Public)*
- `GET /api/reports/my` — Daftar laporan milik user yang sedang login *(Bearer)*
- `GET /api/reports/my/:id` — Detail laporan milik user (termasuk status `menunggu_verifikasi` & `ditolak`) *(Bearer)*
- `POST /api/reports` — Buat laporan baru dengan upload foto (`multipart/form-data`) *(Bearer)*

### Admin Reports (`/api/admin`)
- `GET /api/admin/reports` — Daftar semua laporan untuk admin + ringkasan jumlah per status *(Bearer, Admin)*
- `GET /api/admin/reports/:id` — Detail laporan lengkap untuk admin (semua status) *(Bearer, Admin)*
- `PATCH /api/admin/reports/:id/moderate` — Moderasi status laporan (`diverifikasi`, `sedang_diproses`, `selesai`, `ditolak`) *(Bearer, Admin)*
- `GET /api/admin/activities` — Riwayat aktivitas moderasi admin *(Bearer, Admin)*

### Categories (`/api/categories`)
- `GET /api/categories` — Daftar kategori *(Public)*
- `GET /api/categories/:slug` — Detail kategori berdasarkan slug *(Public)*
- `POST /api/categories` — Tambah kategori *(Bearer, Admin)*
- `PATCH /api/categories/:id` — Ubah kategori *(Bearer, Admin)*
- `DELETE /api/categories/:id` — Hapus kategori *(Bearer, Admin)*

### Users (`/api/users`)
- `GET /api/users` — Daftar user (pagination & query `search`) *(Bearer, Admin)*
- `GET /api/users/:id` — Detail user berdasarkan UUID *(Bearer, Admin)*
- `GET /api/users/email/:email` — Detail user berdasarkan email *(Bearer, Admin)*
- `GET /api/users/full-name/:fullName` — Cari user berdasarkan nama lengkap *(Bearer, Admin)*
- `POST /api/users` — Tambah user baru *(Bearer, Admin)*
- `PUT /api/users/:id` — Perbarui data user *(Bearer, Admin)*
- `DELETE /api/users/:id` — Hapus user *(Bearer, Admin)*

### Health (`/api/health`)
- `GET /api/health` — Status layanan backend & koneksi database *(Public)*

---

## Useful Docker Commands

```bash
make ps          # Cek status seluruh container
make logs        # Lihat log container secara live
make shell-app   # Masuk ke shell container backend
make shell-web   # Masuk ke shell container frontend
make down        # Hentikan seluruh container
make sync-web    # Tarik pembaruan frontend via git subtree
```

---

## Local Development (Without Docker)

Pastikan PostgreSQL berjalan dan `DATABASE_URL` pada `.env` sudah mengarah ke instance lokal Anda:

```bash
npm install
npm run lint
npm run build
npm test
npm run test:e2e
```
