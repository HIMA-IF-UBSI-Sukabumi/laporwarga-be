import { QueryClientProvider } from '@tanstack/react-query'
import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import {
  GuestOnlyRoute,
  ProtectedRoute,
} from '@/features/auth/presentation/components/RouteGuards'
import HomePage from '@/features/landing/presentation/pages/HomePage'
import { queryClient } from '@/shared/api/queryClient'
import MainLayout from '@/shared/layout/MainLayout'

const ExploreReportsPage = lazy(
  () => import('@/features/reports/presentation/pages/ExploreReportsPage'),
)
const ReportDetailPage = lazy(
  () => import('@/features/reports/presentation/pages/ReportDetailPage'),
)
const CreateReportPage = lazy(
  () => import('@/features/reports/presentation/pages/CreateReportPage'),
)
const GuidePage = lazy(
  () => import('@/features/guide/presentation/pages/GuidePage'),
)
const AboutPage = lazy(
  () => import('@/features/about/presentation/pages/AboutPage'),
)
const LoginPage = lazy(
  () => import('@/features/auth/presentation/pages/LoginPage'),
)
const RegisterPage = lazy(
  () => import('@/features/auth/presentation/pages/RegisterPage'),
)

const UserDashboardLayout = lazy(
  () =>
    import('@/features/user-dashboard/presentation/components/UserDashboardLayout'),
)
const UserOverviewPage = lazy(
  () =>
    import('@/features/user-dashboard/presentation/pages/UserOverviewPage'),
)
const UserReportsPage = lazy(
  () =>
    import('@/features/user-dashboard/presentation/pages/UserReportsPage'),
)
const UserReportDetailPage = lazy(
  () =>
    import('@/features/user-dashboard/presentation/pages/UserReportDetailPage'),
)
const UserProfilePage = lazy(
  () =>
    import('@/features/user-dashboard/presentation/pages/UserProfilePage'),
)

const AdminDashboardLayout = lazy(
  () =>
    import('@/features/admin-dashboard/presentation/components/AdminDashboardLayout'),
)
const AdminOverviewPage = lazy(
  () =>
    import('@/features/admin-dashboard/presentation/pages/AdminOverviewPage'),
)
const AdminReportsPage = lazy(
  () =>
    import('@/features/admin-dashboard/presentation/pages/AdminReportsPage'),
)
const AdminReportDetailPage = lazy(
  () =>
    import('@/features/admin-dashboard/presentation/pages/AdminReportDetailPage'),
)
const AdminCategoriesPage = lazy(
  () =>
    import('@/features/admin-dashboard/presentation/pages/AdminCategoriesPage'),
)
const AdminUsersPage = lazy(
  () =>
    import('@/features/admin-dashboard/presentation/pages/AdminUsersPage'),
)
const AdminSettingsPage = lazy(
  () =>
    import('@/features/admin-dashboard/presentation/pages/AdminSettingsPage'),
)

function RouteLoadingFallback() {
  return (
    <div className="lw-section flex-1 flex items-center justify-center bg-canvas">
      <div className="flex items-center gap-3 text-body-sm text-muted">
        <span
          aria-hidden="true"
          className="w-5 h-5 rounded-full border-2 border-teal border-t-transparent animate-spin"
        />
        <span>Memuat halaman...</span>
      </div>
    </div>
  )
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Suspense fallback={<RouteLoadingFallback />}>
          <Routes>
            <Route element={<MainLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/laporan" element={<ExploreReportsPage />} />
              <Route path="/laporan/:id" element={<ReportDetailPage />} />
              <Route path="/buat-laporan" element={<CreateReportPage />} />
              <Route path="/panduan" element={<GuidePage />} />
              <Route path="/tentang" element={<AboutPage />} />

              <Route element={<GuestOnlyRoute />}>
                <Route path="/masuk" element={<LoginPage />} />
                <Route path="/daftar" element={<RegisterPage />} />
              </Route>
              <Route path="/login" element={<Navigate to="/masuk" replace />} />
              <Route
                path="/register"
                element={<Navigate to="/daftar" replace />}
              />
            </Route>

            <Route element={<ProtectedRoute />}>
              <Route path="/dashboard" element={<UserDashboardLayout />}>
                <Route index element={<UserOverviewPage />} />
                <Route path="laporan-saya" element={<UserReportsPage />} />
                <Route
                  path="laporan-saya/:id"
                  element={<UserReportDetailPage />}
                />
                <Route path="profil" element={<UserProfilePage />} />
              </Route>
            </Route>

            <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
              <Route path="/admin" element={<AdminDashboardLayout />}>
                <Route index element={<AdminOverviewPage />} />
                <Route path="laporan" element={<AdminReportsPage />} />
                <Route path="laporan/:id" element={<AdminReportDetailPage />} />
                <Route
                  path="menunggu-verifikasi"
                  element={<AdminReportsPage />}
                />
                <Route path="sedang-diproses" element={<AdminReportsPage />} />
                <Route path="selesai" element={<AdminReportsPage />} />
                <Route path="kategori" element={<AdminCategoriesPage />} />
                <Route path="pengguna" element={<AdminUsersPage />} />
                <Route path="pengaturan" element={<AdminSettingsPage />} />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </QueryClientProvider>
  )
}

export default App
