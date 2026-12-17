import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import type { LandingStatItem } from '@/features/landing/domain/landing.types'
import type { PublicCategoryMeta } from '@/features/reports/domain/report.types'
import { axiosClient, unwrapApiData } from '@/shared/api/axiosClient'
import { useCategoriesQuery } from '@/shared/api/categories'

interface ReportStatsResponse {
  total: number
  processing: number
  resolved: number
}

// Pilih ikon kartu kategori dari slug-nya.
function iconForSlug(slug: string): PublicCategoryMeta['iconType'] {
  if (slug.includes('jalan')) return 'road'
  if (slug.includes('lampu')) return 'lamp'
  if (slug.includes('drainase') || slug.includes('saluran')) return 'drainage'
  if (slug.includes('sampah')) return 'trash'
  return 'facility'
}

function toStatItems(stats: ReportStatsResponse): LandingStatItem[] {
  return [
    {
      id: 'stat-total',
      label: 'Total Laporan',
      value: String(stats.total),
      accentClass: 'text-navy',
      note: 'Jumlah seluruh laporan warga yang tercatat.',
    },
    {
      id: 'stat-diproses',
      label: 'Sedang Diproses',
      value: String(stats.processing),
      accentClass: 'text-teal',
      note: 'Laporan yang sedang dalam penanganan.',
    },
    {
      id: 'stat-selesai',
      label: 'Selesai',
      value: String(stats.resolved),
      accentClass: 'text-success',
      note: 'Laporan yang sudah selesai ditindaklanjuti.',
    },
  ]
}

export function useLandingStats() {
  return useQuery({
    queryKey: ['landing', 'stats'],
    queryFn: async () => {
      const response = await axiosClient.get<
        ReportStatsResponse | { data: ReportStatsResponse }
      >('/reports/stats')
      return toStatItems(unwrapApiData(response.data))
    },
  })
}

export function useLandingCategories() {
  const query = useCategoriesQuery()
  const data = useMemo<PublicCategoryMeta[] | undefined>(
    () =>
      query.data?.map((category) => ({
        id: category.slug,
        name: category.name,
        description: category.description,
        iconType: iconForSlug(category.slug),
      })),
    [query.data],
  )

  return {
    ...query,
    data,
  }
}