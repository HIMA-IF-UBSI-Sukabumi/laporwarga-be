import { REPORT_STATUS } from '@/shared/config/designTokens'
import type { ReportStatus } from '@/shared/types/common'

export interface StatusBadgeProps {
  status: ReportStatus
}

/**
 * Reusable StatusBadge untuk menampilkan 5 status resmi laporan LaporWarga
 */
function StatusBadge({ status }: StatusBadgeProps) {
  const config = REPORT_STATUS[status] ?? REPORT_STATUS.menunggu_verifikasi

  return (
    <span className={config.badgeClass}>
      <span className="badge-dot" aria-hidden="true" />
      <span>{config.label}</span>
    </span>
  )
}

export default StatusBadge
