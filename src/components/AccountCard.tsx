import { Link } from '@tanstack/react-router'
import { Wallet, PiggyBank, CreditCard, Plane } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { formatCurrency, formatCardNumber } from '../lib/format'
import type { Account } from '../../db/schema'

const typeMeta: Record<
  string,
  { icon: LucideIcon; gradient: string; chip: string }
> = {
  checking: {
    icon: Wallet,
    gradient: 'from-brand-600 via-brand-700 to-brand-900',
    chip: 'bg-white/15 text-white',
  },
  savings: {
    icon: PiggyBank,
    gradient: 'from-violet-600 via-violet-700 to-indigo-900',
    chip: 'bg-white/15 text-white',
  },
  credit: {
    icon: CreditCard,
    gradient: 'from-ink-800 via-ink-900 to-ink-950',
    chip: 'bg-white/15 text-white',
  },
}

const colorOverrides: Record<string, { gradient: string }> = {
  emerald: { gradient: 'from-brand-600 via-brand-700 to-brand-900' },
  violet: { gradient: 'from-violet-600 via-violet-700 to-indigo-900' },
  slate: { gradient: 'from-ink-800 via-ink-900 to-ink-950' },
  amber: { gradient: 'from-amber-500 via-amber-600 to-orange-700' },
}

export function AccountCard({
  account,
  linkToAccountId,
  showHolder = false,
}: {
  account: Account & { cardCount?: number }
  linkToAccountId?: number
  showHolder?: boolean
}) {
  const base = typeMeta[account.type] ?? typeMeta.checking
  const override = colorOverrides[account.color]
  const gradient = override?.gradient ?? base.gradient
  const Icon = base.icon
  const isCredit = account.type === 'credit'

  const body = (
    <div
      className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${gradient} p-5 text-white shadow-sm transition-transform hover:-translate-y-0.5`}
    >
      <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10" />
      <div className="absolute -bottom-10 -right-2 h-24 w-24 rounded-full bg-white/5" />

      <div className="relative flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Icon className="h-4 w-4 text-white/80" />
            <span className="text-xs font-medium uppercase tracking-wider text-white/70">
              {account.type}
            </span>
          </div>
          <p className="mt-2 text-sm font-semibold text-white">
            {account.name}
          </p>
          <p className="text-xs text-white/60">
            {account.institution} • {formatCardNumber(account.mask)}
          </p>
        </div>
        <div className="flex h-8 w-11 items-center justify-center rounded-md bg-yellow-300/90 text-[10px] font-bold text-yellow-900">
          CHIP
        </div>
      </div>

      <div className="relative mt-6">
        <p className="text-xs text-white/60">
          {isCredit ? 'Current balance' : 'Available balance'}
        </p>
        <p className="mt-1 text-2xl font-semibold tracking-tight">
          {formatCurrency(
            isCredit ? account.balance : account.available,
            account.currency,
          )}
        </p>
      </div>

      {showHolder && (
        <div className="relative mt-5 flex items-end justify-between">
          <p className="text-xs font-medium uppercase tracking-wider text-white/80">
            Alex Morgan
          </p>
          <Plane className="h-4 w-4 text-white/70" />
        </div>
      )}

      {typeof account.cardCount === 'number' && account.cardCount > 0 && (
        <div className="relative mt-4 inline-flex rounded-md bg-white/15 px-2 py-1 text-[11px] font-medium text-white">
          {account.cardCount} card{account.cardCount > 1 ? 's' : ''}
        </div>
      )}
    </div>
  )

  if (linkToAccountId !== undefined) {
    return (
      <Link
        to="/accounts/$accountId"
        params={{ accountId: String(linkToAccountId) }}
        className="block"
      >
        {body}
      </Link>
    )
  }
  return body
}
