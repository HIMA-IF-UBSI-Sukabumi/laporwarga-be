import { useQuery } from '@tanstack/react-query'
import { reportKeys } from '@/features/reports/application/reportKeys'
import { reportRepository } from '@/features/reports/infrastructure/reportRepositoryProvider'

export function useReportDetail(reportId: string | undefined) {
  return useQuery({
    queryKey: reportKeys.detail(reportId ?? ''),
    queryFn: () => reportRepository.getReportById(reportId ?? ''),
    enabled: Boolean(reportId),
  })
}
