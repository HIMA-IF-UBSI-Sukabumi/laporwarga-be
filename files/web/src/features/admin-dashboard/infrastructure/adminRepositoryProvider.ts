import type { AdminRepository } from '@/features/admin-dashboard/domain/adminRepository'
import { axiosAdminRepository } from '@/features/admin-dashboard/infrastructure/axiosAdminRepository'

export const adminRepository: AdminRepository = axiosAdminRepository
