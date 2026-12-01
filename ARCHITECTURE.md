# ARCHITECTURE.md — Feature-Based Clean Architecture

Dokumen ini menjelaskan struktur direktori, pembagian layer, dan alur data pada **LaporWarga FE**.

---

## 1. Peta Direktori `src/`

```text
src/
├── app/                            # Bootstrap, QueryClientProvider, Router, Global CSS
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
│
├── assets/                         # Aset statis (.svg)
│
├── shared/                         # Modul generik lintas fitur
│   ├── api/                        # Axios client & TanStack QueryClient
│   ├── config/                     # Design tokens, status mapping, data navigasi
│   ├── layout/                     # MainLayout, Navbar, Footer
│   ├── store/                      # Zustand global UI store (useUiStore)
│   ├── types/                      # Tipe dasar bersama (ReportStatus, PaginationMeta, ApiErrorPayload)
│   └── ui/                         # Komponen UI reusable (StatusBadge, Pagination, PasswordInput, dll.)
│
└── features/                       # Fitur-fitur domain aplikasi
    ├── auth/                       # Masuk & Daftar akun warga
    ├── landing/                    # Halaman beranda publik
    ├── reports/                    # Jelajahi laporan, detail laporan, buat laporan
    ├── user-dashboard/             # Dashboard & riwayat laporan warga
    └── admin-dashboard/            # Dashboard pengelola, moderasi, & kategori
```

---

## 2. Alur Ketergantungan Clean Architecture

```mermaid
flowchart LR
    P["presentation/ (Pages & Components)"] --> A["application/ (Hooks, Query, Store)"]
    A --> D["domain/ (Types, Zod Schemas, Repo Interface)"]
    I["infrastructure/ (Dummy & Axios Repos)"] --> D
    A --> I
    I --> API["shared/api/axiosClient"]
```

### Tanggung Jawab Tiap Layer
| Layer | Isi | Boleh Mengimpor | Tidak Boleh Mengimpor |
|---|---|---|---|
| `domain/` | Types, Zod schemas, Repository interfaces | `zod`, `@/shared/types/*` | `react`, `axios`, `zustand`, `@tanstack/react-query` |
| `application/` | TanStack Query hooks, Query keys, Zustand stores | `domain/`, `infrastructure/*Provider`, `@tanstack/react-query`, `zustand` | Komponen UI (`presentation/`) |
| `infrastructure/` | `dummy*Repository`, `axios*Repository`, `*RepositoryProvider` | `domain/`, `@/shared/api/axiosClient`, `@/assets/*` | Komponen UI (`presentation/`) |
| `presentation/` | Pages (`.tsx`), Components (`.tsx`) | `application/`, `domain/` (types/schemas), `@/shared/ui/*` | Langsung memanggil `axiosClient` |

---

## 3. Pembagian State Management

1. **Server State → TanStack Query (`@tanstack/react-query`)**
   - Contoh: daftar laporan publik (`useExploreReports`), detail laporan (`useReportDetail`), mutasi buat laporan (`useCreateReportMutation`), mutasi login/register (`useLoginMutation`, `useRegisterMutation`), dan daftar laporan warga (`useUserDashboardReports`).
2. **Client / Session State → Zustand (`zustand`)**
   - `useAuthStore` (`@/features/auth/application/authStore.ts`): menyimpan `user`, `accessToken`, dan `isAuthenticated` (persisted di `lw-auth-session`).
   - `useUiStore` (`@/shared/store/uiStore.ts`): menyimpan state notifikasi/toast UI global.
3. **Form State & Validation → React Hook Form + Zod**
   - `LoginPage.tsx`, `RegisterPage.tsx`, `CreateReportPage.tsx`, dan form kategori di `AdminDashboardPage.tsx`.

---

## 4. Cara Menambah Fitur Baru

1. Buat folder `src/features/<nama-fitur>/` dengan subfolder `domain/`, `application/`, `infrastructure/`, `presentation/`.
2. Definisikan tipe data, Zod schema, dan interface repository di `domain/`.
3. Buat implementasi repository (`dummy*Repository.ts` dan `axios*Repository.ts`) beserta `*RepositoryProvider.ts` di `infrastructure/`.
4. Buat TanStack Query hooks (dan Zustand store jika perlu client state) di `application/`.
5. Bangun komponen & halaman di `presentation/`, lalu daftarkan rutenya di [src/app/App.tsx](file:///Users/m1zaru/Development/Personal/laporwarga-fe/src/app/App.tsx).
