import type { LucideIcon } from 'lucide-react'
import { ChevronRight } from 'lucide-react'
import { Link } from '@tanstack/react-router'

export function Panel({
  title,
  action,
  actionTo,
  icon: Icon,
  children,
  className = '',
  bodyClassName = '',
}: {
  title?: string
  action?: string
  actionTo?: string
  icon?: LucideIcon
  children: React.ReactNode
  className?: string
  bodyClassName?: string
}) {
  const actionEl = actionTo ? (
    <Link
      to={actionTo as never}
      className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:text-brand-800"
    >
      {action}
      <ChevronRight className="h-3.5 w-3.5" />
    </Link>
  ) : (
    action && (
      <span className="text-xs font-medium text-ink-400">{action}</span>
    )
  )

  return (
    <section
      className={`rounded-2xl border border-ink-100 bg-white ${className}`}
    >
      {title && (
        <header className="flex items-center justify-between border-b border-ink-100 px-5 py-4">
          <div className="flex items-center gap-2">
            {Icon && <Icon className="h-4 w-4 text-ink-400" />}
            <h2 className="text-sm font-semibold text-ink-900">{title}</h2>
          </div>
          {actionEl}
        </header>
      )}
      <div className={`px-5 py-4 ${bodyClassName}`}>{children}</div>
    </section>
  )
}
