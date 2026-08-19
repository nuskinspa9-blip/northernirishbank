import { Link } from '@tanstack/react-router'
import { ChevronRight } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export function StatTile({
  label,
  value,
  sublabel,
  trend,
  trendDirection = 'up',
  icon: Icon,
  tint = 'bg-brand-50 text-brand-700',
  to,
}: {
  label: string
  value: string
  sublabel?: string
  trend?: string
  trendDirection?: 'up' | 'down' | 'neutral'
  icon: LucideIcon
  tint?: string
  to?: string
}) {
  const trendColor =
    trendDirection === 'up'
      ? 'text-brand-600'
      : trendDirection === 'down'
        ? 'text-rose-600'
        : 'text-ink-500'

  const content = (
    <div className="group relative h-full rounded-2xl border border-ink-100 bg-white p-5 transition-all hover:border-ink-200 hover:shadow-sm">
      <div className="flex items-start justify-between">
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${tint}`}>
          <Icon className="h-5 w-5" />
        </div>
        {trend && (
          <span className={`text-xs font-semibold ${trendColor}`}>
            {trend}
          </span>
        )}
      </div>
      <p className="mt-4 text-2xl font-semibold tracking-tight text-ink-900">
        {value}
      </p>
      <p className="mt-1 text-sm text-ink-500">{label}</p>
      {sublabel && (
        <p className="mt-0.5 text-xs text-ink-400">{sublabel}</p>
      )}
      {to && (
        <ChevronRight className="absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-300 transition-transform group-hover:translate-x-0.5 group-hover:text-ink-500" />
      )}
    </div>
  )

  if (to) {
    return (
      <Link to={to as never} className="block h-full">
        {content}
      </Link>
    )
  }
  return content
}
