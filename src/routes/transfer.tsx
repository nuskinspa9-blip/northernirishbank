import { createFileRoute, Link, useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import {
  ArrowLeftRight,
  ArrowRight,
  Check,
  AlertCircle,
  User,
  Building2,
  Zap,
  ShieldCheck,
} from 'lucide-react'
import { Panel } from '../components/Panel'
import { formatCurrency } from '../lib/format'
import {
  getAccounts,
  getPayees,
  transferFunds,
} from '../server/banking.functions'

export const Route = createFileRoute('/transfer')({
  component: TransferPage,
  loader: async () => {
    const [accounts, payees] = await Promise.all([getAccounts(), getPayees()])
    return { accounts, payees }
  },
})

type Tab = 'between' | 'person' | 'external'

function TransferPage() {
  const { accounts, payees } = Route.useLoaderData()
  const router = useRouter()
  const [tab, setTab] = useState<Tab>('between')
  const [fromId, setFromId] = useState<number | ''>(
    accounts[0]?.id ?? '',
  )
  const [toId, setToId] = useState<number | ''>(
    accounts[1]?.id ?? '',
  )
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')
  const [payeeId, setPayeeId] = useState<number | ''>(payees[0]?.id ?? '')
  const [status, setStatus] = useState<
    { kind: 'idle' } | { kind: 'pending' } | { kind: 'error'; message: string } | { kind: 'success' }
  >({ kind: 'idle' })

  const fromAccount = accounts.find((a) => a.id === fromId)
  const toAccount = accounts.find((a) => a.id === toId)
  const payee = payees.find((p) => p.id === payeeId)

  const sourceAccounts = accounts.filter((a) => a.type !== 'credit' || tab === 'between')
  const amountNum = Number(amount) || 0

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (status.kind === 'pending') return
    setStatus({ kind: 'pending' })

    try {
      if (!fromId) {
        throw new Error('Please choose a source account.')
      }
      const destinationId =
        tab === 'between'
          ? toId
          : accounts.find((a) => a.id !== fromId)?.id

      if (!destinationId) {
        throw new Error('Please choose a destination.')
      }
      if (destinationId === fromId) {
        throw new Error('Source and destination must differ.')
      }

      const memo =
        note ||
        (tab === 'between'
          ? undefined
          : `Payment to ${payee?.name ?? 'recipient'}`)

      await transferFunds({
        data: {
          fromAccountId: Number(fromId),
          toAccountId: Number(destinationId),
          amount: amountNum,
          note: memo,
        },
      })
      setStatus({ kind: 'success' })
      setAmount('')
      setNote('')
      setTimeout(() => {
        router.invalidate()
        setStatus({ kind: 'idle' })
      }, 1800)
    } catch (err) {
      setStatus({
        kind: 'error',
        message: err instanceof Error ? err.message : 'Transfer failed.',
      })
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink-900 sm:text-3xl">
          Transfer
        </h1>
        <p className="text-sm text-ink-500">
          Move money between your accounts or send to someone else.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Panel title="New transfer" icon={ArrowLeftRight}>
            <div className="mb-6 grid grid-cols-3 gap-1 rounded-xl bg-ink-100 p-1">
              <TabButton
                active={tab === 'between'}
                onClick={() => setTab('between')}
                icon={ArrowLeftRight}
                label="Between accounts"
              />
              <TabButton
                active={tab === 'person'}
                onClick={() => setTab('person')}
                icon={User}
                label="To a person"
              />
              <TabButton
                active={tab === 'external'}
                onClick={() => setTab('external')}
                icon={Building2}
                label="External"
              />
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <Field label="From" icon={ArrowRight}>
                <select
                  value={fromId}
                  onChange={(e) => setFromId(Number(e.target.value))}
                  className="w-full rounded-lg border border-ink-200 bg-white px-3 py-2.5 text-sm text-ink-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
                  required
                >
                  <option value="" disabled>
                    Select source account
                  </option>
                  {sourceAccounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} •••• {a.mask} · {formatCurrency(a.available)}
                    </option>
                  ))}
                </select>
              </Field>

              {tab === 'between' && (
                <Field label="To" icon={ArrowRight}>
                  <select
                    value={toId}
                    onChange={(e) => setToId(Number(e.target.value))}
                    className="w-full rounded-lg border border-ink-200 bg-white px-3 py-2.5 text-sm text-ink-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
                    required
                  >
                    <option value="" disabled>
                      Select destination account
                    </option>
                    {accounts
                      .filter((a) => a.id !== fromId)
                      .map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name} •••• {a.mask}
                        </option>
                      ))}
                  </select>
                </Field>
              )}

              {(tab === 'person' || tab === 'external') && (
                <>
                  <Field label="Recipient" icon={User}>
                    <select
                      value={payeeId}
                      onChange={(e) => setPayeeId(Number(e.target.value))}
                      className="w-full rounded-lg border border-ink-200 bg-white px-3 py-2.5 text-sm text-ink-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
                      required
                    >
                      <option value="" disabled>
                        Select a recipient
                      </option>
                      {payees.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} · {p.handle} ({p.bank})
                        </option>
                      ))}
                    </select>
                  </Field>
                  <p className="rounded-lg bg-ink-50 px-3 py-2 text-xs text-ink-500">
                    Demo transfers route to your next available account and
                    record the recipient's name in the transaction note.
                  </p>
                </>
              )}

              <Field label="Amount" icon={Zap}>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-ink-400">
                    $
                  </span>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-full rounded-lg border border-ink-200 bg-white py-2.5 pl-7 pr-3 text-sm text-ink-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
                    required
                  />
                </div>
              </Field>

              <Field label="Note (optional)" icon={ShieldCheck}>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Rent, dinner split, etc."
                  maxLength={80}
                  className="w-full rounded-lg border border-ink-200 bg-white px-3 py-2.5 text-sm text-ink-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
                />
              </Field>

              {status.kind === 'error' && (
                <div className="flex items-start gap-2 rounded-lg bg-rose-50 px-3 py-2.5 text-sm text-rose-700">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{status.message}</span>
                </div>
              )}

              {status.kind === 'success' && (
                <div className="flex items-center gap-2 rounded-lg bg-brand-50 px-3 py-2.5 text-sm text-brand-700">
                  <Check className="h-4 w-4" />
                  Transfer complete! Refreshing balances…
                </div>
              )}

              <div className="flex items-center justify-between">
                <p className="text-xs text-ink-400">
                  {fromAccount
                    ? `Available: ${formatCurrency(fromAccount.available)}`
                    : 'Select a source account'}
                </p>
                <button
                  type="submit"
                  disabled={status.kind === 'pending'}
                  className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {status.kind === 'pending' ? 'Sending…' : 'Send money'}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </form>
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel title="Transfer summary" icon={ShieldCheck}>
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink-500">From</dt>
                <dd className="font-medium text-ink-900">
                  {fromAccount ? `${fromAccount.name}` : '—'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-500">To</dt>
                <dd className="font-medium text-ink-900">
                  {tab === 'between'
                    ? toAccount?.name ?? '—'
                    : payee?.name ?? '—'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-500">Amount</dt>
                <dd className="font-semibold text-ink-900">
                  {amountNum > 0 ? formatCurrency(amountNum) : '—'}
                </dd>
              </div>
              <div className="flex justify-between border-t border-ink-100 pt-3">
                <dt className="text-ink-500">Fee</dt>
                <dd className="font-medium text-brand-700">Free</dd>
              </div>
            </dl>
          </Panel>

          <Panel title="Saved recipients" icon={User} actionTo="/transfer" action="Manage">
            <ul className="divide-y divide-ink-50">
              {payees.map((p) => (
                <li key={p.id} className="flex items-center gap-3 py-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-ink-100 text-xs font-semibold text-ink-700">
                    {p.name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')
                      .slice(0, 2)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink-900">
                      {p.name}
                    </p>
                    <p className="truncate text-xs text-ink-400">
                      {p.handle} · {p.bank}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </Panel>

          <Link
            to="/transactions"
            className="block rounded-2xl border border-ink-100 bg-white p-4 text-sm text-ink-500 hover:border-ink-200"
          >
            View all past transfers →
          </Link>
        </div>
      </div>
    </div>
  )
}

function TabButton({
  active,
  onClick,
  icon: Icon,
  label,
}: {
  active: boolean
  onClick: () => void
  icon: typeof ArrowLeftRight
  label: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold transition-colors ${
        active
          ? 'bg-white text-ink-900 shadow-sm'
          : 'text-ink-500 hover:text-ink-800'
      }`}
    >
      <Icon className="h-3.5 w-3.5" />
      <span className="hidden sm:inline">{label}</span>
      <span className="sm:hidden">{label.split(' ')[0]}</span>
    </button>
  )
}

function Field({
  label,
  icon: Icon,
  children,
}: {
  label: string
  icon: typeof ArrowRight
  children: React.ReactNode
}) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ink-500">
        <Icon className="h-3.5 w-3.5" />
        {label}
      </span>
      {children}
    </label>
  )
}
