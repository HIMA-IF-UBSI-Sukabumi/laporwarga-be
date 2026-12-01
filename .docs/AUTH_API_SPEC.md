# AUTH_API_SPEC.md — Spesifikasi Backend API Autentikasi LaporWarga

Dokumen ini menjadi acuan pembuatan **Backend Auth API** agar langsung kompatibel dengan frontend `laporwarga-fe` tanpa perlu mengubah kontrak repository yang sudah ada.

---

## 1. Konteks Integrasi Frontend

Frontend sudah menyiapkan client HTTP dan repository auth yang siap disambungkan:

- **HTTP Client:** [src/shared/api/axiosClient.ts](file:///Users/m1zaru/Development/Personal/laporwarga-fe/src/shared/api/axiosClient.ts)
  - `baseURL`: `import.meta.env.VITE_API_BASE_URL ?? ''`
  - `timeout`: `15000` ms
  - Header default: `Content-Type: application/json` dan `Accept: application/json`
  - Otomatis menyisipkan `Authorization: Bearer <accessToken>` jika user sudah login.
  - Jika server mengembalikan HTTP `401`, frontend otomatis memanggil `clearSession()` untuk menghapus sesi dari `localStorage` (`lw-auth-session`).
- **Repository:** [src/features/auth/infrastructure/axiosAuthRepository.ts](file:///Users/m1zaru/Development/Personal/laporwarga-fe/src/features/auth/infrastructure/axiosAuthRepository.ts)
- **Tipe Data & Validasi:** [src/features/auth/domain/auth.types.ts](file:///Users/m1zaru/Development/Personal/laporwarga-fe/src/features/auth/domain/auth.types.ts) & [src/features/auth/domain/authValidator.ts](file:///Users/m1zaru/Development/Personal/laporwarga-fe/src/features/auth/domain/authValidator.ts)

### Konfigurasi CORS (Wajib di Backend)
Pastikan backend mengizinkan origin frontend (misal `http://localhost:5173` saat development) dengan:
- **Methods:** `GET, POST, PUT, PATCH, DELETE, OPTIONS`
- **Headers:** `Content-Type, Authorization, Accept`

---

## 2. Daftar Endpoint Auth

### A. Registrasi Akun Warga
Mendaftarkan pengguna baru dengan role default `warga`.

- **Endpoint:** `POST /api/auth/register`
- **Auth Required:** Tidak

#### Request Body
```json
{
  "fullName": "Budi Santoso",
  "email": "budi@email.com",
  "password": "Password123"
}
```

#### Aturan Validasi Backend (Sinkron dengan `registerSchema`)
| Field | Aturan |
|---|---|
| `fullName` | Wajib, string, di-trim, minimal **3** karakter, maksimal **80** karakter. |
| `email` | Wajib, string, di-trim & lowercase, format email valid, harus **unik** (belum terdaftar). |
| `password` | Wajib, string, minimal **8** karakter, wajib mengandung kombinasi **huruf** (`[a-zA-Z]`) dan **angka** (`\d`). |

#### Response Sukses (`201 Created`)
```json
{
  "fullName": "Budi Santoso",
  "email": "budi@email.com",
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```
> **Catatan:** Field `accessToken` bersifat opsional pada `register` menurut tipe `AuthSessionPreview` (di frontend saat ini `useRegisterMutation` menampilkan status berhasil daftar dan tidak otomatis login). Namun, mengembalikan `accessToken` tetap aman dan kompatibel.

---

### B. Login Pengguna
Mengautentikasi pengguna dan mengembalikan access token (JWT).

- **Endpoint:** `POST /api/auth/login`
- **Auth Required:** Tidak

#### Request Body
```json
{
  "email": "budi@email.com",
  "password": "Password123"
}
```

#### Aturan Validasi Backend (Sinkron dengan `loginSchema`)
| Field | Aturan |
|---|---|
| `email` | Wajib, string, di-trim & lowercase, format email valid. |
| `password` | Wajib, string, minimal **6** karakter. |

#### Response Sukses (`200 OK`)
```json
{
  "fullName": "Budi Santoso",
  "email": "budi@email.com",
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```
> **Penting:** `accessToken` **wajib** ada pada response login, karena `useAuthStore` menentukan `isAuthenticated: Boolean(session.accessToken)`.

---

### C. Endpoint Tambahan yang Direkomendasikan (MVP)

Endpoint berikut belum dipanggil di `axiosAuthRepository.ts`, tetapi direkomendasikan untuk melengkapi fitur profil & logout di [PRD.md](file:///Users/m1zaru/Development/Personal/laporwarga-fe/PRD.md):

1. **`GET /api/auth/me`** *(Auth Required: `Bearer <accessToken>`)*
   - Mengembalikan profil user yang sedang login (`{ id, fullName, email, role }`) untuk validasi sesi saat reload atau halaman profil.
2. **`POST /api/auth/logout`** *(Auth Required: `Bearer <accessToken>`)*
   - Opsional jika backend menerapkan token blacklist/revocation. Saat ini frontend cukup memanggil `clearSession()` di client.

---

## 3. Format Error Standar (`ApiErrorPayload`)

Frontend menormalkan semua error HTTP melalui interceptor di `axiosClient.ts` ke tipe `ApiErrorPayload` ([src/shared/types/common.ts](file:///Users/m1zaru/Development/Personal/laporwarga-fe/src/shared/types/common.ts)):

```json
{
  "message": "Email atau kata sandi yang Anda masukkan tidak sesuai.",
  "code": "AUTH_INVALID_CREDENTIALS",
  "errors": {
    "email": ["Format email belum sesuai."]
  }
}
```

- **`message`** *(string, wajib)*: Pesan error dalam **Bahasa Indonesia** yang ramah masyarakat awam, karena `LoginPage.tsx` dan `RegisterPage.tsx` langsung menampilkan `error.message` ke kotak alert UI.
- **`code`** *(string, opsional)*: Kode error internal untuk debugging/logging.
- **`errors`** *(Record<string, string[]>, opsional)*: Detail error validasi per field.

### Panduan HTTP Status Code
| Status | Kondisi | Contoh `code` | Contoh `message` |
|---|---|---|---|
| `400` / `422` | Input tidak valid (gagal validasi schema) | `VALIDATION_ERROR` | `"Data yang dikirim belum lengkap atau tidak sesuai format."` |
| `401` | Email/password salah atau token kedaluwarsa/tidak valid | `AUTH_INVALID_CREDENTIALS` | `"Email atau kata sandi yang Anda masukkan tidak sesuai."` |
| `409` | Email sudah terdaftar saat `POST /api/auth/register` | `EMAIL_ALREADY_EXISTS` | `"Alamat email ini sudah terdaftar. Silakan masuk atau gunakan email lain."` |
| `429` | Terlalu banyak percobaan login/register (rate limit) | `TOO_MANY_REQUESTS` | `"Terlalu banyak percobaan. Silakan tunggu beberapa menit sebelum mencoba lagi."` |
| `500` | Kesalahan internal server | `INTERNAL_SERVER_ERROR` | `"Terjadi kendala pada server. Silakan coba beberapa saat lagi."` |

---

## 4. Rekomendasi Skema Database & Keamanan

### Tabel `users`
| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | `UUID` (PK) | Primary key |
| `full_name` | `VARCHAR(80)` | Nama lengkap pengguna |
| `email` | `VARCHAR(255)` | `UNIQUE`, `NOT NULL`, simpan dalam lowercase |
| `password_hash` | `TEXT` | Hash menggunakan **bcrypt** (cost ≥ 10) atau **Argon2id** |
| `role` | `ENUM('warga', 'admin')` | Default `'warga'` (disiapkan untuk Dashboard Admin) |
| `created_at` | `TIMESTAMP` | Waktu pembuatan akun |
| `updated_at` | `TIMESTAMP` | Waktu pembaruan terakhir |

### Checklist Keamanan Backend
1. **Jangan pernah** mengembalikan `password` atau `password_hash` di response JSON mana pun.
2. **Jangan bedakan** pesan error antara "email tidak ditemukan" dan "password salah" saat login (gunakan pesan umum seperti `"Email atau kata sandi yang Anda masukkan tidak sesuai."`) untuk mencegah *user enumeration*.
3. Terapkan **rate limiting** pada `/api/auth/login` dan `/api/auth/register`.
4. Gunakan JWT dengan masa berlaku yang wajar (misal `1d` atau `7d` jika belum ada refresh token) dan payload minimal (`sub`: user id, `email`, `role`).

---

## 5. Cara Mengaktifkan di Frontend Setelah API Siap

1. Buat file `.env` di root proyek `laporwarga-fe`:
   ```env
   VITE_API_BASE_URL=http://localhost:3000
   ```
2. Buka [src/features/auth/infrastructure/authRepositoryProvider.ts](file:///Users/m1zaru/Development/Personal/laporwarga-fe/src/features/auth/infrastructure/authRepositoryProvider.ts) dan ubah provider dari dummy ke axios:
   ```ts
   import type { AuthRepository } from '@/features/auth/domain/authRepository'
   import { axiosAuthRepository } from '@/features/auth/infrastructure/axiosAuthRepository'

   export const authRepository: AuthRepository = axiosAuthRepository
   ```
