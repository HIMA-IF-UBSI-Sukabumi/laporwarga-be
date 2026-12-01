import { QueryClientProvider } from '@tanstack/react-query'
import {
  BrowserRouter,
  Link,
  Navigate,
  Route,
  Routes,
} from 'react-router-dom'
import AdminDashboardLayout from '@/features/admin-dashboard/presentation/components/AdminDashboardLayout'
import AdminDashboardPage from '@/features/admin-dashboard/presentation/pages/AdminDashboardPage'
import LoginPage from '@/features/auth/presentation/pages/LoginPage'
import RegisterPage from '@/features/auth/presentation/pages/RegisterPage'
import HomePage from '@/features/landing/presentation/pages/HomePage'
import CreateReportPage from '@/features/reports/presentation/pages/CreateReportPage'
import ExploreReportsPage from '@/features/reports/presentation/pages/ExploreReportsPage'
import ReportDetailPage from '@/features/reports/presentation/pages/ReportDetailPage'
import UserDashboardLayout from '@/features/user-dashboard/presentation/components/UserDashboardLayout'
import UserDashboardPage from '@/features/user-dashboard/presentation/pages/UserDashboardPage'
import { queryClient } from '@/shared/api/queryClient'
import MainLayout from '@/shared/layout/MainLayout'

interface RouteSectionNoticeProps {
  eyebrow: string
  title: string
  description: string
}

function RouteSectionNotice({
  eyebrow,
  title,
  description,
}: RouteSectionNoticeProps) {
  return (
    <section className="lw-section flex-1 flex items-center">
      <div className="lw-container max-w-2xl">
        <div className="card p-6 sm:p-8 space-y-4">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <p className="text-eyebrow text-teal">{eyebrow}</p>
            <span className="badge badge-verified">
              <span className="badge-dot" aria-hidden="true" />
              Rute Aktif
            </span>
          </div>

          <h1 className="heading-1">{title}</h1>
          <p className="text-body text-muted">{description}</p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <Link id="notice-back-home" to="/" className="btn btn-primary">
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/laporan" element={<ExploreReportsPage />} />
            <Route path="/laporan/:id" element={<ReportDetailPage />} />
            <Route path="/buat-laporan" element={<CreateReportPage />} />
            <Route path="/masuk" element={<LoginPage />} />
            <Route path="/daftar" element={<RegisterPage />} />
            <Route path="/login" element={<Navigate to="/masuk" replace />} />
            <Route
              path="/register"
              element={<Navigate to="/daftar" replace />}
            />
            <Route
              path="/panduan"
              element={
                <RouteSectionNotice
                  eyebrow="Publik • Informasi Warga"
                  title="Panduan Penggunaan LaporWarga"
                  description="Halaman panduan lengkap pelaporan serta ketentuan verifikasi bagi masyarakat siap dibangun pada tahap berikutnya."
                />
              }
            />
            <Route
              path="/tentang"
              element={
                <RouteSectionNotice
                  eyebrow="Publik • Profil Layanan"
                  title="Tentang Platform LaporWarga"
                  description="Informasi mengenai tujuan layanan, transparansi tindak lanjut, dan peran pengelola lingkungan."
                />
              }
            />
          </Route>

          <Route path="/dashboard" element={<UserDashboardLayout />}>
            <Route index element={<UserDashboardPage section="overview" />} />
            <Route
              path="laporan-saya"
              element={<UserDashboardPage section="reports" />}
            />
            <Route
              path="profil"
              element={<UserDashboardPage section="profile" />}
            />
          </Route>

          <Route path="/admin" element={<AdminDashboardLayout />}>
            <Route index element={<AdminDashboardPage view="dashboard" />} />
            <Route path="laporan" element={<AdminDashboardPage view="all" />} />
            <Route
              path="menunggu-verifikasi"
              element={<AdminDashboardPage view="pending" />}
            />
            <Route
              path="sedang-diproses"
              element={<AdminDashboardPage view="processing" />}
            />
            <Route
              path="selesai"
              element={<AdminDashboardPage view="resolved" />}
            />
            <Route
              path="kategori"
              element={<AdminDashboardPage view="categories" />}
            />
            <Route
              path="pengaturan"
              element={<AdminDashboardPage view="settings" />}
            />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  )
}

export default App
