import { useQuery } from '@tanstack/react-query'
import type { LandingStatItem } from '@/features/landing/domain/landing.types'
import type { PublicCategoryMeta } from '@/features/reports/infrastructure/dummyReportsData'
import { axiosClient, unwrapApiData } from '@/shared/api/axiosClient'
import { fetchCategories } from '@/shared/api/categories'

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
    { id: 'stat-total', label: 'Total Laporan', value: String(stats.total),
      accentClass: 'text-navy', note: 'Jumlah seluruh laporan warga yang tercatat.' },
    { id: 'stat-diproses', label: 'Sedang Diproses', value: String(stats.processing),
      accentClass: 'text-teal', note: 'Laporan yang sedang dalam penanganan.' },
    { id: 'stat-selesai', label: 'Selesai', value: String(stats.resolved),
      accentClass: 'text-success', note: 'Laporan yang sudah selesai ditindaklanjuti.' },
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
  return useQuery({
    // Diawali 'categories' agar ikut ter-refresh saat admin mengubah kategori.
    queryKey: ['categories', 'public'],
    queryFn: async (): Promise<PublicCategoryMeta[]> => {
      const categories = await fetchCategories()
      return categories.map((category) => ({
        id: category.slug, // CategoryCard memakai id sebagai slug di link
        name: category.name,
        description: category.description,
        iconType: iconForSlug(category.slug),
      }))
    },
  })
}