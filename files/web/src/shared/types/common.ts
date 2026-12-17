export type ReportStatus =
  | 'menunggu_verifikasi'
  | 'diverifikasi'
  | 'sedang_diproses'
  | 'selesai'
  | 'ditolak'

export interface PaginationMeta {
  page: number
  limit: number
  totalItems: number
  totalPages: number
  hasNextPage: boolean
  hasPreviousPage: boolean
}

export interface PaginationParams {
  page?: number
  limit?: number
}

export interface PaginatedResponse<T> {
  data: T[]
  meta: PaginationMeta
}

export interface ApiErrorPayload {
  message?: string
  code?: string
  errors?: Record<string, string[]>
}
