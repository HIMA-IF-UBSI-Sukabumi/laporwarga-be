const DATE_FORMATTER = new Intl.DateTimeFormat('id-ID', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'Asia/Jakarta',
})

const DATE_TIME_FORMATTER = new Intl.DateTimeFormat('id-ID', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Asia/Jakarta',
})

function parseDate(value: string | Date | null | undefined): Date | null {
  if (!value) return null
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

export function formatDate(value: string | Date | null | undefined): string {
  if (!value) return '-'
  const parsed = parseDate(value)
  if (!parsed) return String(value)
  return DATE_FORMATTER.format(parsed)
}

export function formatDateTime(
  value: string | Date | null | undefined,
): string {
  if (!value) return '-'
  const parsed = parseDate(value)
  if (!parsed) return String(value)
  return `${DATE_TIME_FORMATTER.format(parsed)} WIB`
}
