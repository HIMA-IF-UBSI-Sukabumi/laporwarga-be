export interface StatCardProps {
  label: string
  value: string
  note?: string
  accentClass?: string
}

/**
 * Reusable StatCard untuk menampilkan ringkasan metrik laporan
 */
function StatCard({
  label,
  value,
  note,
  accentClass = 'text-navy',
}: StatCardProps) {
  return (
    <article className="card-stat flex flex-col justify-between gap-4">
      <div>
        <p className={`stat-value ${accentClass}`}>{value}</p>
        <h3 className="stat-label mt-2">{label}</h3>
      </div>

      {note && (
        <p className="text-body-sm text-muted pt-3 border-t border-line">
          {note}
        </p>
      )}
    </article>
  )
}

export default StatCard
