import axios, { AxiosError, type AxiosInstance } from 'axios'
import { useAuthStore } from '@/features/auth/application/authStore'
import type { ApiErrorPayload } from '@/shared/types/common'

export class ApiError extends Error {
  status: number | undefined
  code: string | undefined
  fieldErrors: Record<string, string[]> | undefined

  constructor(
    message: string,
    status?: number,
    code?: string,
    fieldErrors?: Record<string, string[]>,
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.fieldErrors = fieldErrors
  }
}

export function unwrapApiData<T>(payload: T | { data: T }): T {
  if (
    payload !== null &&
    typeof payload === 'object' &&
    'data' in payload &&
    payload.data !== undefined &&
    payload.data !== null &&
    typeof payload.data === 'object' &&
    !Array.isArray(payload.data)
  ) {
    return payload.data
  }
  return payload as T
}

export const axiosClient: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
})

axiosClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken

  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`
  }

  if (config.data instanceof FormData && config.headers) {
    delete config.headers['Content-Type']
  }

  return config
})

axiosClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorPayload>) => {
    const status = error.response?.status
    if (status === 401) {
      useAuthStore.getState().clearSession()
    }
    const data = error.response?.data
    const message =
      data?.message ??
      error.message ??
      'Terjadi kendala saat menghubungi server.'

    return Promise.reject(
      new ApiError(message, status, data?.code, data?.errors),
    )
  },
)

export function unwrapApiList<T>(payload: T[] | { data: T[] }): T[] {
  return Array.isArray(payload) ? payload : payload.data
}