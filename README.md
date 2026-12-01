# LaporWarga FE

Platform web responsif untuk pelaporan kerusakan infrastruktur dan fasilitas umum lingkungan secara digital, transparan, dan terdokumentasi.

## Teknologi Utama

- **React 19** + **TypeScript** (`strict: true`)
- **Vite 8** (dengan path alias `@/*` → `./src/*`)
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **React Router DOM v7**
- **TanStack Query v5** (`@tanstack/react-query`)
- **Axios** (`axios`)
- **Zustand** (`zustand`)
- **React Hook Form** + **Zod v4** (`@hookform/resolvers`)
- **Oxlint** (`oxlint`)

## Menjalankan Aplikasi Secara Lokal

1. Pastikan **Node.js** sudah terpasang.
2. Pasang seluruh dependency:
   ```bash
   npm install
   ```
3. Jalankan server pengembangan:
   ```bash
   npm run dev
   ```

## Script Tersedia

```bash
npm run dev         # Menjalankan Vite dev server
npm run typecheck   # Pengecekan tipe TypeScript (tsc --noEmit)
npm run lint        # Linting kode dengan oxlint
npm run build       # Build produksi dengan Vite
npm run preview     # Pratinjau hasil build produksi
```

## Dokumentasi Proyek

- [AGENTS.md](./AGENTS.md) — Panduan dan aturan kerja untuk AI coding agent
- [ARCHITECTURE.md](./ARCHITECTURE.md) — Penjelasan Feature-Based Clean Architecture & alur data
- [INFRASTRUCTURE.md](./INFRASTRUCTURE.md) — Konfigurasi Axios, TanStack Query, Zustand, & integrasi REST API
- [PRD.md](./PRD.md) — Product Requirements Document
- [PLAN.md](./PLAN.md) — Development Roadmap
