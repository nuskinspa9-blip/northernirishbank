import { createFileRoute, Link } from '@tanstack/react-router'
import { Bar, Doughnut } from 'react-chartjs-2'
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  ArrowDownLeft,
  ArrowUpRight,
  PiggyBank,
  Receipt,
  ArrowRight,
  Sparkles,
} from 'lucide-react'
import { StatTile } from '../components/StatTile'
import { Panel } from '../components/Panel'
import { AccountCard } from '../components/AccountCard'
import { TransactionRow } from '../components/TransactionRow'
import { categoryMeta } from '../components/CategoryIcon'
import { formatCurrency } from '../lib/format'
import '../lib/charts'
import {
  getAccounts,
  getDashboardSummary,
  getMonthlyCashflow,
  getSpendingByCategory,
  getRecentActivity,
  type DashboardSummary,
  type MonthlyPoint,
  type CategorySlice,
} from '../server/banking.functions'
import { ensureSeedData } from '../server/seed.functions'

export const Route = createFileRoute('/')({
  component: Dashboard,
  loader: async () => {
    await ensureSeedData()
    const [summary, accounts, cashflow, categories, recent] = await Promise.all([
      getDashboardSummary(),
      getAccounts(),
      getMonthlyCashflow(),
      getSpendingByCategory(),
      getRecentActivity({ data: { limit: 6 } }),
    ])
    return { summary, accounts, cashflow, categories, recent }
  },
})

function Dashboard() {
  const { summary, accounts, cashflow, categories, recent } = Route.useLoaderData()
  const topAccounts = accounts.slice(0, 3)

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-100 px-2.5 py-1 text-[11px] font-semibold text-brand-700">
            <Sparkles className="h-3 w-3" />
            All accounts synced
          </span>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink-900 sm:text-3xl">
          Welcome back, Alex
        </h1>
        <p className="text-sm text-ink-500">
          Here's your financial snapshot for{' '}
          {new Date().toLocaleString('en-US', {
            month: 'long',
            year: 'numeric',
          })}
          .
        </p>
      </div>

      <DashboardStats summary={summary} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <CashflowChart cashflow={cashflow} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <SpendingDonut categories={categories} />
            <SavingsCard summary={summary} />
          </div>
        </div>

        <div className="space-y-6">
          <Panel
            title="My accounts"
            action="View all"
            actionTo="/accounts"
            icon={Wallet}
            bodyClassName="space-y-3"
          >
            {topAccounts.map((account) => (
              <AccountCard key={account.id} account={account} linkToAccountId={account.id} />
            ))}
          </Panel>

          <Panel
            title="Quick actions"
            icon={ArrowRight}
            bodyClassName="grid grid-cols-2 gap-3"
          >
            <QuickAction
              to="/transfer"
              icon={ArrowUpRight}
              label="Send money"
              tint="bg-brand-50 text-brand-700"
            />
            <QuickAction
              to="/transactions"
              icon={Receipt}
              label="Activity"
              tint="bg-violet-50 text-violet-700"
            />
            <QuickAction
              to="/cards"
              icon={Wallet}
              label="Manage cards"
              tint="bg-amber-50 text-amber-700"
            />
            <QuickAction
              to="/accounts"
              icon={PiggyBank}
              label="Open account"
              tint="bg-blue-50 text-blue-700"
            />
          </Panel>
        </div>
      </div>

      <Panel
        title="Recent activity"
        action="See all"
        actionTo="/transactions"
        icon={Receipt}
        bodyClassName="divide-y divide-ink-50"
      >
        {recent.length === 0 ? (
          <p className="py-6 text-center text-sm text-ink-400">
            No recent transactions.
          </p>
        ) : (
          recent.map((txn) => (
            <TransactionRow
              key={txn.id}
              id={txn.id}
              name={txn.name}
              merchant={txn.merchant}
              category={txn.category}
              amount={txn.amount}
              date={txn.date}
              accountName={txn.accountName}
              accountMask={txn.accountMask}
              accountColor={txn.accountColor}
              showAccount
            />
          ))
        )}
      </Panel>
    </div>
  )
}

function DashboardStats({ summary }: { summary: DashboardSummary }) {
  const spendingTrendDir =
    summary.spendingChange > 0 ? 'down' : summary.spendingChange < 0 ? 'up' : 'neutral'
  const spendingTrend =
    summary.spendingChange === 0
      ? '0%'
      : `${summary.spendingChange > 0 ? '+' : ''}${summary.spendingChange.toFixed(1)}%`

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatTile
        label="Net worth"
        value={formatCurrency(summary.netWorth)}
        sublabel={`${summary.accountCount} accounts`}
        icon={Wallet}
        tint="bg-brand-50 text-brand-700"
        to="/accounts"
      />
      <StatTile
        label="Available balance"
        value={formatCurrency(summary.totalBalance)}
        sublabel="Across checking & savings"
        icon={TrendingUp}
        tint="bg-violet-50 text-violet-700"
      />
      <StatTile
        label="Income this month"
        value={formatCurrency(summary.monthlyIncome)}
        trend="+ on track"
        trendDirection="up"
        icon={ArrowDownLeft}
        tint="bg-emerald-50 text-emerald-700"
      />
      <StatTile
        label="Spending this month"
        value={formatCurrency(Math.abs(summary.monthlySpending))}
        trend={spendingTrend}
        trendDirection={spendingTrendDir as 'up' | 'down' | 'neutral'}
        icon={ArrowUpRight}
        tint="bg-amber-50 text-amber-700"
      />
    </div>
  )
}

function QuickAction({
  to,
  icon: Icon,
  label,
  tint,
}: {
  to: string
  icon: typeof Wallet
  label: string
  tint: string
}) {
  return (
    <Link
      to={to as never}
      className="flex flex-col items-start gap-3 rounded-xl border border-ink-100 p-4 transition-colors hover:border-ink-200 hover:bg-ink-50"
    >
      <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${tint}`}>
        <Icon className="h-4 w-4" />
      </div>
      <p className="text-sm font-medium text-ink-900">{label}</p>
    </Link>
  )
}

function CashflowChart({ cashflow }: { cashflow: MonthlyPoint[] }) {
  const data = {
    labels: cashflow.map((p) => p.month),
    datasets: [
      {
        label: 'Income',
        data: cashflow.map((p) => p.income),
        backgroundColor: 'rgba(16, 131, 84, 0.85)',
        borderRadius: 6,
        barThickness: 18,
      },
      {
        label: 'Spending',
        data: cashflow.map((p) => p.spending),
        backgroundColor: 'rgba(245, 158, 11, 0.85)',
        borderRadius: 6,
        barThickness: 18,
      },
    ],
  }
  return (
    <Panel title="Cashflow" action="Last 6 months" icon={TrendingUp} bodyClassName="pt-2">
      <div className="h-72">
        <Bar
          data={data}
          options={{
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                position: 'bottom',
                labels: { boxWidth: 10, boxHeight: 10, usePointStyle: true },
              },
              tooltip: {
                callbacks: {
                  label: (ctx) =>
                    ` ${ctx.dataset.label}: ${formatCurrency(Number(ctx.raw))}`,
                },
              },
            },
            scales: {
              y: {
                beginAtZero: true,
                ticks: {
                  callback: (v) =>
                    `$${Number(v).toLocaleString('en-US', { maximumFractionDigits: 0 })}`,
                },
                grid: { color: 'rgba(15, 23, 42, 0.06)' },
              },
              x: { grid: { display: false } },
            },
          }}
        />
      </div>
    </Panel>
  )
}

function SpendingDonut({ categories }: { categories: CategorySlice[] }) {
  const top = categories.slice(0, 5)
  const otherTotal = categories.slice(5).reduce((s, c) => s + c.amount, 0)
  const slices = otherTotal > 0 ? [...top, { category: 'other', amount: otherTotal }] : top

  const palette = [
    'rgba(16, 131, 84, 0.9)',
    'rgba(124, 58, 237, 0.9)',
    'rgba(245, 158, 11, 0.9)',
    'rgba(59, 130, 246, 0.9)',
    'rgba(236, 72, 153, 0.9)',
    'rgba(148, 163, 184, 0.9)',
  ]

  const data = {
    labels: slices.map((s) => categoryMeta[s.category]?.label ?? 'Other'),
    datasets: [
      {
        data: slices.map((s) => s.amount),
        backgroundColor: palette.slice(0, slices.length),
        borderWidth: 0,
      },
    ],
  }

  const total = slices.reduce((s, c) => s + c.amount, 0)

  return (
    <Panel title="Spending by category" action="This month" icon={TrendingDown}>
      {slices.length === 0 ? (
        <p className="py-8 text-center text-sm text-ink-400">No spending yet.</p>
      ) : (
        <>
          <div className="relative mx-auto h-40 w-40">
            <Doughnut
              data={data}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                cutout: '72%',
                plugins: {
                  legend: { display: false },
                  tooltip: {
                    callbacks: {
                      label: (ctx) =>
                        ` ${ctx.label}: ${formatCurrency(Number(ctx.raw))}`,
                    },
                  },
                },
              }}
            />
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <p className="text-[11px] text-ink-400">Total</p>
              <p className="text-base font-semibold text-ink-900">
                {formatCurrency(total)}
              </p>
            </div>
          </div>
          <ul className="mt-4 space-y-2">
            {slices.map((s, i) => (
              <li key={s.category} className="flex items-center gap-2 text-sm">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: palette[i] }}
                />
                <span className="flex-1 text-ink-600">
                  {categoryMeta[s.category]?.label ?? 'Other'}
                </span>
                <span className="font-medium text-ink-900">
                  {formatCurrency(s.amount)}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </Panel>
  )
}

function SavingsCard({ summary }: { summary: DashboardSummary }) {
  const rate = Math.max(0, Math.min(100, summary.savingsRate))
  return (
    <Panel title="Savings rate" action="This month" icon={PiggyBank}>
      <div className="flex flex-col items-center justify-center py-4">
        <div className="relative h-40 w-40">
          <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
            <circle
              cx="50"
              cy="50"
              r="42"
              fill="none"
              stroke="rgba(15, 23, 42, 0.08)"
              strokeWidth="10"
            />
            <circle
              cx="50"
              cy="50"
              r="42"
              fill="none"
              stroke="rgb(16, 131, 84)"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={`${(rate / 100) * 264} 264`}
            />
          </svg>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <p className="text-2xl font-semibold text-ink-900">
              {rate.toFixed(0)}%
            </p>
            <p className="text-[11px] text-ink-400">saved</p>
          </div>
        </div>
        <p className="mt-4 text-center text-xs text-ink-500">
          You kept{' '}
          <span className="font-semibold text-brand-700">
            {formatCurrency(summary.monthlyIncome + summary.monthlySpending)}
          </span>{' '}
          of your income this month.
        </p>
      </div>
    </Panel>
  )
}
