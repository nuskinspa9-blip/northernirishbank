import { CategoryIcon } from './CategoryIcon'
import { formatSignedCurrency, formatRelativeDate } from '../lib/format'

export type TransactionRowProps = {
  id: number
  name: string
  merchant?: string | null
  category: string
  amount: string | number
  date: string | Date
  pending?: boolean
  accountName?: string
  accountMask?: string
  accountColor?: string
  showAccount?: boolean
}

const colorMap: Record<string, string> = {
  emerald: 'bg-brand-500',
  violet: 'bg-violet-500',
  slate: 'bg-ink-700',
  amber: 'bg-amber-500',
}

export function TransactionRow({
  name,
  merchant,
  category,
  amount,
  date,
  pending,
  accountName,
  accountMask,
  accountColor,
  showAccount,
}: TransactionRowProps) {
  const amountNum = typeof amount === 'string' ? Number(amount) : amount
  const isCredit = amountNum > 0

  return (
    <div className="flex items-center gap-4 py-3">
      <CategoryIcon category={category} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate text-sm font-medium text-ink-900">
            {merchant ?? name}
          </p>
          {pending && (
            <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-700">
              Pending
            </span>
          )}
        </div>
        <p className="truncate text-xs text-ink-400">
          {merchant ? name : formatRelativeDate(date)}
          {showAccount && accountName && accountMask ? (
            <>
              {' · '}
              <span className="inline-flex items-center gap-1">
                <span
                  className={`inline-block h-1.5 w-1.5 rounded-full ${
                    colorMap[accountColor ?? 'slate'] ?? 'bg-ink-400'
                  }`}
                />
                {accountName} •••• {accountMask}
              </span>
            </>
          ) : null}
        </p>
      </div>
      <div className="text-right">
        <p
          className={`text-sm font-semibold ${
            isCredit ? 'text-brand-700' : 'text-ink-900'
          }`}
        >
          {formatSignedCurrency(amountNum)}
        </p>
        <p className="text-[11px] text-ink-400">
          {formatRelativeDate(date)}
        </p>
      </div>
    </div>
  )
}
