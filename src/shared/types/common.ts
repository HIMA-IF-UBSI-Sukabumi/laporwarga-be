export type ReportStatus =
  | 'menunggu_verifikasi'
  | 'diverifikasi'
  | 'sedang_diproses'
  | 'selesai'
  | 'ditolak'

export interface PaginationMeta {
  currentPage: number
  totalPages: number
  totalItems: number
  itemsPerPage: number
}

export interface ApiErrorPayload {
  message?: string
  code?: string
  errors?: Record<string, string[]>
}
