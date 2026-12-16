import { axiosClient, unwrapApiList } from '@/shared/api/axiosClient'

export interface ApiCategory {
  id: string
  name: string
  slug: string
  description: string
  hint: string
}

export async function fetchCategories(): Promise<ApiCategory[]> {
  const response = await axiosClient.get<ApiCategory[] | { data: ApiCategory[] }>(
    '/categories',
    { params: { limit: 100 } },
  )
  return unwrapApiList(response.data)
}