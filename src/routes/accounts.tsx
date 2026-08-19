import { createFileRoute, Link } from '@tanstack/react-router'
import { Wallet, Plus, ArrowUpRight } from 'lucide-react'
import { Panel } from '../components/Panel'
import { AccountCard } from '../components/AccountCard'
import { formatCurrency } from '../lib/format'
import { getAccounts } from '../server/banking.functions'

export const Route = createFileRoute('/accounts')({
  component: AccountsPage,
  loader: async () => {
    const accounts = await getAccounts()
    return { accounts }
  },
})

function AccountsPage() {
  const { accounts } = Route.useLoaderData()

  const totalAssets = accounts
    .filter((a) => a.type !== 'credit')
    .reduce((s, a) => s + Number(a.balance), 0)
  const totalLiabilities = accounts
    .filter((a) => a.type === 'credit')
    .reduce((s, a) => s + Math.abs(Number(a.balance)), 0)

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight text-ink-900 sm:text-3xl">
          Accounts
        </h1>
        <p className="text-sm text-ink-500">
          {accounts.length} linked accounts · Updated just now
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryTile
          label="Total assets"
          value={formatCurrency(totalAssets)}
          tint="text-brand-700"
        />
        <SummaryTile
          label="Total liabilities"
          value={formatCurrency(totalLiabilities)}
          tint="text-rose-600"
        />
        <SummaryTile
          label="Net worth"
          value={formatCurrency(totalAssets - totalLiabilities)}
          tint="text-ink-900"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Panel
            title="Linked accounts"
            icon={Wallet}
            bodyClassName="grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            {accounts.map((account) => (
              <AccountCard
                key={account.id}
                account={account}
                linkToAccountId={account.id}
              />
            ))}
            <button className="flex min-h-[180px] flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-ink-200 p-5 text-ink-400 transition-colors hover:border-brand-400 hover:bg-brand-50/40 hover:text-brand-700">
              <Plus className="h-6 w-6" />
              <span className="text-sm font-medium">Open a new account</span>
            </button>
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel title="Account summary" icon={Wallet}>
            <ul className="divide-y divide-ink-50">
              {accounts.map((a) => (
                <li key={a.id} className="flex items-center justify-between py-3">
                  <Link
                    to="/accounts/$accountId"
                    params={{ accountId: String(a.id) }}
                    className="flex items-center gap-3 text-sm"
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${
                        a.color === 'emerald'
                          ? 'bg-brand-500'
                          : a.color === 'violet'
                            ? 'bg-violet-500'
                            : a.color === 'amber'
                              ? 'bg-amber-500'
                              : 'bg-ink-600'
                      }`}
                    />
                    <span className="font-medium text-ink-900">{a.name}</span>
                    <span className="text-xs text-ink-400">•••• {a.mask}</span>
                  </Link>
                  <span
                    className={`text-sm font-semibold ${
                      a.type === 'credit' ? 'text-rose-600' : 'text-ink-900'
                    }`}
                  >
                    {formatCurrency(a.balance)}
                  </span>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel title="Need a hand?" icon={ArrowUpRight}>
            <p className="text-sm text-ink-500">
              Thinking about a high-yield savings or a new rewards card? Compare
              options and apply in minutes.
            </p>
            <Link
              to="/support"
              className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-700"
            >
              Talk to an advisor
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </Panel>
        </div>
      </div>
    </div>
  )
}

function SummaryTile({
  label,
  value,
  tint,
}: {
  label: string
  value: string
  tint: string
}) {
  return (
    <div className="rounded-2xl border border-ink-100 bg-white p-5">
      <p className="text-xs font-medium uppercase tracking-wider text-ink-400">
        {label}
      </p>
      <p className={`mt-2 text-2xl font-semibold ${tint}`}>{value}</p>
    </div>
  )
}
