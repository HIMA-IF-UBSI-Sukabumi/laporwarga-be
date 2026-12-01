import { useQuery } from '@tanstack/react-query'
import { reportKeys } from '@/features/reports/application/reportKeys'
import type { ReportFilterParams } from '@/features/reports/domain/report.types'
import { reportRepository } from '@/features/reports/infrastructure/reportRepositoryProvider'

export function useExploreReports(filters: ReportFilterParams) {
  return useQuery({
    queryKey: reportKeys.list(filters),
    queryFn: () => reportRepository.getPublicReports(filters),
  })
}
