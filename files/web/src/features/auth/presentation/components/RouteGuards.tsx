import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/features/auth/application/authStore'
import type { UserRole } from '@/features/auth/domain/auth.types'

export interface ProtectedRouteProps {
  allowedRoles?: UserRole[]
}

export function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const location = useLocation()
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const accessToken = useAuthStore((state) => state.accessToken)
  const userRole: UserRole = useAuthStore((state) => state.user?.role ?? 'warga')

  if (!isAuthenticated || !accessToken) {
    return <Navigate to="/masuk" replace state={{ from: location }} />
  }

  if (allowedRoles && !allowedRoles.includes(userRole)) {
    const fallbackPath = userRole === 'admin' ? '/admin' : '/dashboard'
    return <Navigate to={fallbackPath} replace />
  }

  return <Outlet />
}

export function GuestOnlyRoute() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const accessToken = useAuthStore((state) => state.accessToken)
  const userRole = useAuthStore((state) => state.user?.role)

  if (isAuthenticated && accessToken) {
    return (
      <Navigate
        to={userRole === 'admin' ? '/admin' : '/dashboard'}
        replace
      />
    )
  }

  return <Outlet />
}
