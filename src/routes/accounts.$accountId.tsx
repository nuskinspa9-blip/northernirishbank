import { createFileRoute, Link } from '@tanstack/react-router'
import {
  ArrowLeft,
  ArrowUpRight,
  ArrowDownLeft,
  Download,
  Settings,
  Shield,
  Plus,
} from 'lucide-react'
import { Panel } from '../components/Panel'
import { AccountCard } from '../components/AccountCard'
import { TransactionRow } from '../components/TransactionRow'
import { StatTile } from '../components/StatTile'
import { formatCurrency } from '../lib/format'
import {
  getAccount,
  getAccountTransactions,
  getAccounts,
} from '../server/banking.functions'

export const Route = createFileRoute('/accounts/$accountId')({
  component: AccountDetailPage,
  loader: async ({ params }) => {
    const id = Number(params.accountId)
    const [account, transactions, allAccounts] = await Promise.all([
      getAccount({ data: { id } }),
      getAccountTransactions({ data: { accountId: id, limit: 25 } }),
      getAccounts(),
    ])
    return { account, transactions, allAccounts }
  },
})

function AccountDetailPage() {
  const { account, transactions, allAccounts } = Route.useLoaderData()

  if (!account) {
    return (
      <div className="mx-auto max-w-2xl py-16 text-center">
        <p className="text-sm text-ink-500">Account not found.</p>
        <Link
          to="/accounts"
          className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-700"
        >
          <ArrowLeft className="h-4 w-4" /> Back to accounts
        </Link>
      </div>
    )
  }

  const isCredit = account.type === 'credit'
  const available = Number(account.available)
  const balance = Number(account.balance)
  const used = isCredit ? Math.abs(balance) : 0
  const limit = isCredit && account ? available + used : 0
  const utilization = isCredit && limit > 0 ? (used / limit) * 100 : 0

  const income = transactions
    .filter((t) => Number(t.amount) > 0)
    .reduce((s, t) => s + Number(t.amount), 0)
  const spending = transactions
    .filter((t) => Number(t.amount) < 0)
    .reduce((s, t) => s + Number(t.amount), 0)

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <Link
          to="/accounts"
          className="inline-flex items-center gap-1 text-sm font-medium text-ink-500 hover:text-ink-900"
        >
          <ArrowLeft className="h-4 w-4" /> Accounts
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink-900 sm:text-3xl">
          {account.name}
        </h1>
        <p className="text-sm text-ink-500">
          {account.institution} •••• {account.mask} ·{' '}
          <span className="capitalize">{account.type}</span> account
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6">
          <AccountCard account={account} />
          <div className="space-y-3">
            <ActionButton
              to="/transfer"
              icon={ArrowUpRight}
              label="Send money"
              tint="bg-brand-600 text-white hover:bg-brand-700"
            />
            <ActionButton
              to="/transactions"
              icon={ArrowDownLeft}
              label="Request money"
              tint="bg-white text-ink-800 border border-ink-200 hover:bg-ink-50"
            />
            <ActionButton
              to="/cards"
              icon={Plus}
              label="Manage cards"
              tint="bg-white text-ink-800 border border-ink-200 hover:bg-ink-50"
            />
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatTile
              label="Current balance"
              value={formatCurrency(balance)}
              icon={Settings}
              tint="bg-ink-100 text-ink-700"
            />
            <StatTile
              label={isCredit ? 'Available credit' : 'Available'}
              value={formatCurrency(available)}
              icon={Shield}
              tint="bg-brand-50 text-brand-700"
            />
            <StatTile
              label={isCredit ? 'Credit used' : 'Recent income'}
              value={
                isCredit
                  ? formatCurrency(used)
                  : formatCurrency(income)
              }
              icon={isCredit ? ArrowUpRight : ArrowDownLeft}
              tint="bg-amber-50 text-amber-700"
            />
          </div>

          {isCredit && (
            <Panel title="Credit utilization" icon={Shield}>
              <div className="flex items-center justify-between text-sm">
                <span className="text-ink-500">
                  {formatCurrency(used)} of {formatCurrency(limit)} used
                </span>
                <span className="font-semibold text-ink-900">
                  {utilization.toFixed(0)}%
                </span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-ink-100">
                <div
                  className={`h-full rounded-full ${
                    utilization > 30 ? 'bg-amber-500' : 'bg-brand-500'
                  }`}
                  style={{ width: `${Math.min(100, utilization)}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-ink-400">
                Keeping utilization under 30% helps your credit score.
              </p>
            </Panel>
          )}

          <Panel
            title="Recent transactions"
            action="See all"
            actionTo="/transactions"
            icon={Download}
            bodyClassName="divide-y divide-ink-50"
          >
            {transactions.length === 0 ? (
              <p className="py-6 text-center text-sm text-ink-400">
                No transactions yet.
              </p>
            ) : (
              transactions.map((txn) => (
                <TransactionRow
                  key={txn.id}
                  id={txn.id}
                  name={txn.name}
                  merchant={txn.merchant}
                  category={txn.category}
                  amount={txn.amount}
                  date={txn.date}
                  pending={txn.pending}
                />
              ))
            )}
          </Panel>

          <Panel title="Other accounts" icon={ArrowLeft}>
            <ul className="divide-y divide-ink-50">
              {allAccounts
                .filter((a) => a.id !== account.id)
                .map((a) => (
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
        </div>
      </div>
    </div>
  )
}

function ActionButton({
  to,
  icon: Icon,
  label,
  tint,
}: {
  to: string
  icon: typeof ArrowUpRight
  label: string
  tint: string
}) {
  return (
    <Link
      to={to as never}
      className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold ${tint}`}
    >
      <span className="flex items-center gap-2">
        <Icon className="h-4 w-4" />
        {label}
      </span>
      <ArrowUpRight className="h-4 w-4 opacity-70" />
    </Link>
  )
}
