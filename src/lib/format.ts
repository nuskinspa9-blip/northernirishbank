export function formatCurrency(
  amount: number | string,
  currency = 'USD',
  options: Intl.NumberFormatOptions = {},
) {
  const value = typeof amount === 'string' ? Number.parseFloat(amount) : amount
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    ...options,
  }).format(value)
}

export function formatSignedCurrency(
  amount: number | string,
  currency = 'USD',
) {
  const value = typeof amount === 'string' ? Number.parseFloat(amount) : amount
  const formatted = formatCurrency(Math.abs(value), currency)
  return value < 0 ? `-${formatted}` : `+${formatted}`
}

export function formatDate(date: Date | string) {
  const d = typeof date === 'string' ? new Date(date) : date
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(d)
}

export function formatRelativeDate(date: Date | string) {
  const d = typeof date === 'string' ? new Date(date) : date
  const now = new Date()
  const diff = Math.round(
    (now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24),
  )
  if (diff <= 0) return 'Today'
  if (diff === 1) return 'Yesterday'
  if (diff < 7) return `${diff} days ago`
  if (diff < 30) return `${Math.floor(diff / 7)} week${Math.floor(diff / 7) > 1 ? 's' : ''} ago`
  return formatDate(d)
}

export function formatCardNumber(mask: string) {
  return `•••• ${mask}`
}

export function initials(name: string) {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}
