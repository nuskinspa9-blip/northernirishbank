import { createFileRoute, Link } from '@tanstack/react-router'
import { useState, useMemo } from 'react'
import {
  Receipt,
  Search,
  Download,
  ArrowDownLeft,
  ArrowUpRight,
  Filter,
} from 'lucide-react'
import { Panel } from '../components/Panel'
import { TransactionRow } from '../components/TransactionRow'
import { CategoryIcon, categoryMeta } from '../components/CategoryIcon'
import { formatCurrency, formatSignedCurrency } from '../lib/format'
import { getAllTransactions } from '../server/banking.functions'

export const Route = createFileRoute('/transactions')({
  component: TransactionsPage,
  loader: async ({ search }) => {
    const category = (search.category as string | undefined) ?? 'all'
    const transactions = await getAllTransactions({
      data: { limit: 200, category },
    })
    return { transactions, initialCategory: category }
  },
  validateSearch: (search: Record<string, unknown>) => ({
    category: (search.category as string | undefined) ?? 'all',
  }),
})

function TransactionsPage() {
  const { transactions, initialCategory } = Route.useLoaderData()
  const navigate = Route.useNavigate()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState(initialCategory)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return transactions.filter((t) => {
      if (category !== 'all' && t.category !== category) return false
      if (!q) return true
      return (
        t.name.toLowerCase().includes(q) ||
        (t.merchant?.toLowerCase().includes(q) ?? false)
      )
    })
  }, [transactions, query, category])

  const grouped = useMemo(() => {
    const map = new Map<string, typeof filtered>()
    for (const t of filtered) {
      const label = new Date(t.date).toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
      const arr = map.get(label) ?? []
      arr.push(t)
      map.set(label, arr)
    }
    return Array.from(map.entries())
  }, [filtered])

  const totalIn = filtered
    .filter((t) => Number(t.amount) > 0)
    .reduce((s, t) => s + Number(t.amount), 0)
  const totalOut = filtered
    .filter((t) => Number(t.amount) < 0)
    .reduce((s, t) => s + Number(t.amount), 0)

  function selectCategory(next: string) {
    setCategory(next)
    navigate({ search: { category: next }, replace: true })
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink-900 sm:text-3xl">
            Transactions
          </h1>
          <p className="text-sm text-ink-500">
            {filtered.length} transactions · {category === 'all' ? 'All categories' : categoryMeta[category]?.label}
          </p>
        </div>
        <button className="inline-flex items-center gap-2 self-start rounded-lg border border-ink-200 bg-white px-3 py-2 text-sm font-medium text-ink-700 hover:bg-ink-50">
          <Download className="h-4 w-4" />
          Export CSV
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryTile
          label="Money in"
          value={formatCurrency(totalIn)}
          icon={ArrowDownLeft}
          tint="bg-brand-50 text-brand-700"
        />
        <SummaryTile
          label="Money out"
          value={formatCurrency(Math.abs(totalOut))}
          icon={ArrowUpRight}
          tint="bg-amber-50 text-amber-700"
        />
        <SummaryTile
          label="Net"
          value={formatSignedCurrency(totalIn + totalOut)}
          icon={Receipt}
          tint="bg-ink-100 text-ink-700"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        <div className="lg:col-span-1">
          <Panel title="Filters" icon={Filter}>
            <div className="relative mb-4">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search…"
                className="w-full rounded-lg border border-ink-200 bg-white py-2 pl-9 pr-3 text-sm focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
              />
            </div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-400">
              Category
            </p>
            <ul className="space-y-1">
              <CategoryFilter
                active={category === 'all'}
                onClick={() => selectCategory('all')}
                label="All"
                count={transactions.length}
              />
              {Object.entries(categoryMeta).map(([key, meta]) => {
                const count = transactions.filter((t) => t.category === key).length
                if (count === 0) return null
                return (
                  <CategoryFilter
                    key={key}
                    active={category === key}
                    onClick={() => selectCategory(key)}
                    label={meta.label}
                    count={count}
                    icon={<CategoryIcon category={key} size="sm" />}
                  />
                )
              })}
            </ul>
          </Panel>
        </div>

        <div className="lg:col-span-3">
          <Panel
            title="Activity"
            icon={Receipt}
            bodyClassName="space-y-6"
          >
            {grouped.length === 0 ? (
              <p className="py-10 text-center text-sm text-ink-400">
                No transactions match your filters.
              </p>
            ) : (
              grouped.map(([label, items]) => (
                <div key={label}>
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-ink-400">
                    {label}
                  </p>
                  <div className="divide-y divide-ink-50">
                    {items.map((t) => (
                      <Link
                        key={t.id}
                        to="/accounts/$accountId"
                        params={{ accountId: String(t.accountId) }}
                      >
                        <TransactionRow
                          id={t.id}
                          name={t.name}
                          merchant={t.merchant}
                          category={t.category}
                          amount={t.amount}
                          date={t.date}
                          pending={t.pending}
                          accountName={t.accountName}
                          accountMask={t.accountMask}
                          accountColor={t.accountColor}
                          showAccount
                        />
                      </Link>
                    ))}
                  </div>
                </div>
              ))
            )}
          </Panel>
        </div>
      </div>
    </div>
  )
}

function SummaryTile({
  label,
  value,
  icon: Icon,
  tint,
}: {
  label: string
  value: string
  icon: typeof Receipt
  tint: string
}) {
  return (
    <div className="rounded-2xl border border-ink-100 bg-white p-5">
      <div className="flex items-center gap-2">
        <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${tint}`}>
          <Icon className="h-4 w-4" />
        </div>
        <p className="text-xs font-medium uppercase tracking-wider text-ink-400">
          {label}
        </p>
      </div>
      <p className="mt-3 text-xl font-semibold text-ink-900">{value}</p>
    </div>
  )
}

function CategoryFilter({
  active,
  onClick,
  label,
  count,
  icon,
}: {
  active: boolean
  onClick: () => void
  label: string
  count: number
  icon?: React.ReactNode
}) {
  return (
    <li>
      <button
        onClick={onClick}
        className={`flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm transition-colors ${
          active
            ? 'bg-brand-50 text-brand-700 font-semibold'
            : 'text-ink-600 hover:bg-ink-50'
        }`}
      >
        {icon ?? <span className="h-4 w-4" />}
        <span className="flex-1 text-left">{label}</span>
        <span
          className={`rounded-full px-2 py-0.5 text-[11px] ${
            active ? 'bg-brand-100 text-brand-700' : 'bg-ink-100 text-ink-500'
          }`}
        >
          {count}
        </span>
      </button>
    </li>
  )
}
