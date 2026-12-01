# INFRASTRUCTURE.md — HTTP Client, State & Integrasi Backend API

Dokumen ini menjelaskan layer infrastruktur, konfigurasi **Axios**, **TanStack Query**, **Zustand**, serta panduan menyambungkan frontend ke backend REST API.

---

## 1. Axios Client (`@/shared/api/axiosClient.ts`)

File: [src/shared/api/axiosClient.ts](file:///Users/m1zaru/Development/Personal/laporwarga-fe/src/shared/api/axiosClient.ts)

- **`baseURL`**: Mengambil dari environment variable `import.meta.env.VITE_API_BASE_URL ?? ''`.
- **`timeout`**: `15000` ms (15 detik).
- **Request Interceptor**: Otomatis menyisipkan header `Authorization: Bearer <token>` dari `useAuthStore.getState().accessToken` jika tersedia.
- **Response Interceptor**:
  - Jika status HTTP `401`, otomatis memanggil `useAuthStore.getState().clearSession()`.
  - Menormalkan error Axios menjadi instance `ApiError(message, status, code, fieldErrors)`.

### Konfigurasi Environment Variable
Buat file `.env` di root proyek saat menghubungkan ke backend:
```env
VITE_API_BASE_URL=https://api.domain-anda.com
```

---

## 2. TanStack Query (`@/shared/api/queryClient.ts`)

File: [src/shared/api/queryClient.ts](file:///Users/m1zaru/Development/Personal/laporwarga-fe/src/shared/api/queryClient.ts)

Konfigurasi default:
- `staleTime`: `60_000` ms (1 menit)
- `retry`: `1` (queries), `0` (mutations)
- `refetchOnWindowFocus`: `false`

Query key factory tersedia di:
- `@/features/reports/application/reportKeys.ts` (`reportKeys`)
- `@/features/user-dashboard/application/useUserDashboard.ts` (`userDashboardKeys`)

---

## 3. Zustand Stores

- **`useAuthStore`** ([authStore.ts](file:///Users/m1zaru/Development/Personal/laporwarga-fe/src/features/auth/application/authStore.ts)):
  - Menyimpan `user`, `accessToken`, `isAuthenticated` menggunakan `persist` (`localStorage` key: `lw-auth-session`).
  - Dipanggil otomatis oleh `useLoginMutation` saat login sukses mengembalikan `accessToken`, dan dibersihkan saat logout (`UserDashboardLayout`) atau response `401` (`axiosClient`).
- **`useUiStore`** ([uiStore.ts](file:///Users/m1zaru/Development/Personal/laporwarga-fe/src/shared/store/uiStore.ts)):
  - Menyimpan state toast/notifikasi UI global (`toastMessage`, `toastType`, `showToast`, `clearToast`).

---

## 4. Repository Pattern & Cara Swap ke Backend API

Setiap fitur yang berkomunikasi dengan server memiliki:
1. **Interface** di `domain/*Repository.ts`
2. **Dummy Implementation** di `infrastructure/dummy*Repository.ts` (aktif saat ini)
3. **Axios Implementation** di `infrastructure/axios*Repository.ts` (siap pakai)
4. **Provider** di `infrastructure/*RepositoryProvider.ts`

### Langkah Mengaktifkan Backend API Asli
1. Isi `VITE_API_BASE_URL` di `.env`.
2. Ubah export di provider masing-masing fitur:
   - [reportRepositoryProvider.ts](file:///Users/m1zaru/Development/Personal/laporwarga-fe/src/features/reports/infrastructure/reportRepositoryProvider.ts): ganti `dummyReportRepository` → `axiosReportRepository`.
   - [authRepositoryProvider.ts](file:///Users/m1zaru/Development/Personal/laporwarga-fe/src/features/auth/infrastructure/authRepositoryProvider.ts): ganti `dummyAuthRepository` → `axiosAuthRepository`.

### Kontrak Endpoint Default di `axios*Repository.ts`
| Fitur | Method & Endpoint | Payload / Params | Response |
|---|---|---|---|
| Auth Login | `POST /api/auth/login` | `{ email, password }` | `AuthSessionPreview` (`{ fullName, email, accessToken }`) |
| Auth Register | `POST /api/auth/register` | `{ fullName, email, password }` | `AuthSessionPreview` |
| Public Reports | `GET /api/reports` | Query params: `search`, `category`, `status`, `area` | `Report[]` |
| Report Detail | `GET /api/reports/:id` | Path param `id` | `Report` |
| Create Report | `POST /api/reports` | `multipart/form-data` (`title`, `category`, `description`, `address`, `latitude`, `longitude`, `photo`) | `Report` |
