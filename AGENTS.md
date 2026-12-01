# AGENTS.md — Panduan Kerja AI Agent (`laporwarga-fe`)

Dokumen ini adalah acuan wajib bagi AI coding agent saat membaca, menambah, atau memodifikasi kode pada repositori **LaporWarga FE**.

---

## 1. Tech Stack & Tooling

- **Framework:** React 19 + TypeScript (`strict: true`) + Vite 8
- **Routing:** React Router DOM v7
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`) dengan design tokens di [src/app/index.css](file:///Users/m1zaru/Development/Personal/laporwarga-fe/src/app/index.css) dan [src/shared/config/designTokens.ts](file:///Users/m1zaru/Development/Personal/laporwarga-fe/src/shared/config/designTokens.ts)
- **Server State:** TanStack Query v5 (`@tanstack/react-query`)
- **Client / Session State:** Zustand v5 (`zustand`)
- **HTTP Client:** Axios (`axios`)
- **Form & Validation:** React Hook Form (`react-hook-form`) + Zod v4 (`zod`) + `@hookform/resolvers`
- **Linter:** `oxlint`

### Perintah Verifikasi Wajib
Setiap kali selesai melakukan perubahan kode, **wajib** menjalankan:
```bash
npm run typecheck   # tsc --noEmit (harus 0 error)
npm run lint        # oxlint (harus 0 warning & 0 error)
npm run build       # vite build (harus sukses)
```

---

## 2. Aturan Arsitektur (Feature-Based Clean Architecture)

Proyek menggunakan **Feature-Based Clean Architecture** dengan path alias `@/*` → `./src/*`.

### Struktur Utama
- `src/app/` — Bootstrap aplikasi (`main.tsx`, `App.tsx`, `index.css`).
- `src/shared/` — Kode generik lintas fitur (`api/`, `config/`, `layout/`, `store/`, `types/`, `ui/`).
- `src/features/<feature>/` — Modul fitur mandiri (`auth`, `landing`, `reports`, `user-dashboard`, `admin-dashboard`).

### Aturan Layer di Dalam Tiap Fitur
```text
presentation/  ──►  application/  ──►  domain/  ◄──  infrastructure/
```
1. **`domain/`** — Pure TypeScript. Berisi entity types, Zod schemas/validators, dan interface repository. **Dilarang** mengimpor React, Axios, TanStack Query, Zustand, atau UI component.
2. **`application/`** — Berisi TanStack Query hooks (`useQuery`/`useMutation`), query keys, dan Zustand store fitur. Memanggil interface repository (melalui provider), bukan komponen UI.
3. **`infrastructure/`** — Berisi implementasi repository (`dummy*Repository`, `axios*Repository`), `*RepositoryProvider.ts`, dan data dummy.
4. **`presentation/`** — Berisi `components/` dan `pages/` (`.tsx`). Hanya berinteraksi dengan `application/` hooks, `domain/` types/validators, dan `shared/ui/`.

### Aturan Ketergantungan
- **Selalu gunakan path alias `@/*`** (hindari relative path panjang seperti `../../../`).
- **Dilarang circular dependency antar fitur.** Entitas inti laporan berada di `@/features/reports/domain/`.
- **Pemisahan State:**
  - Data dari API / async fetch → **TanStack Query** (`useQuery` / `useMutation`).
  - Session auth / UI state global → **Zustand** (`useAuthStore`, `useUiStore`).
  - Form state & validasi input → **React Hook Form + Zod**.

---

## 3. Aturan Keamanan, Privasi & Bahasa

1. **Jangan pernah menyimpan kata sandi** ke `localStorage`, `sessionStorage`, atau Zustand `persist`. `useAuthStore` hanya menyimpan `user` (`fullName`, `email`) dan `accessToken`.
2. **Privasi Pelapor:** Halaman publik (`/`, `/laporan`, `/laporan/:id`) tidak boleh menampilkan nama, email, atau nomor telepon pelapor.
3. **Bahasa UI:** Seluruh teks yang tampil ke pengguna (label, placeholder, pesan error Zod, tombol) menggunakan **Bahasa Indonesia** yang jelas dan ramah masyarakat awam.
4. **Aksesibilitas:** Pertahankan atribut `id`, `aria-invalid`, `aria-describedby`, `role="alert"`, serta kontras warna sesuai token desain.
