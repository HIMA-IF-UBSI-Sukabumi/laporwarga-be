import { useMutation, useQueryClient } from '@tanstack/react-query'
import { reportKeys } from '@/features/reports/application/reportKeys'
import type { CreateReportPayload } from '@/features/reports/domain/report.types'
import { reportRepository } from '@/features/reports/infrastructure/reportRepositoryProvider'

export function useCreateReportMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreateReportPayload) =>
      reportRepository.createReport(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: reportKeys.lists() })
      void queryClient.invalidateQueries({ queryKey: ['user-dashboard'] })
      void queryClient.invalidateQueries({ queryKey: ['admin-reports'] })
      void queryClient.invalidateQueries({ queryKey: ['landing', 'stats'] })
    },
  })
}
