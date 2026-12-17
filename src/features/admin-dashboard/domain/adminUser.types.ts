import type { PaginationParams } from '@/shared/types/common'

export type UserRole = 'admin' | 'warga'

export interface PublicUser {
  id: string
  fullName: string
  email: string
  role: UserRole
}

export interface AdminUserFilterParams extends PaginationParams {
  search?: string
}

export interface CreateAdminUserPayload {
  fullName: string
  email: string
  password: string
  role: UserRole
}

export interface UpdateAdminUserPayload {
  fullName?: string
  email?: string
  password?: string
  role?: UserRole
}
