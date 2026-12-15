import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  AuthSessionPreview,
  UserRole,
} from '@/features/auth/domain/auth.types'

interface AuthUserSummary {
  fullName: string
  email: string
  role?: UserRole
}

export interface AuthState {
  user: AuthUserSummary | null
  accessToken: string | null
  isAuthenticated: boolean
  setSession: (session: AuthSessionPreview) => void
  clearSession: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      setSession: (session) =>
        set({
          user: {
            fullName: session.fullName,
            email: session.email,
            ...(session.role ? { role: session.role } : {}),
          },
          accessToken: session.accessToken ?? null,
          isAuthenticated: Boolean(session.accessToken),
        }),
      clearSession: () =>
        set({
          user: null,
          accessToken: null,
          isAuthenticated: false,
        }),
    }),
    {
      name: 'lw-auth-session',
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
)
