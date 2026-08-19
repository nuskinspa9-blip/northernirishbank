import { createFileRoute, Link } from '@tanstack/react-router'
import {
  CreditCard,
  Plus,
  Snowflake,
  Eye,
  Settings2,
  Plane,
  ShieldCheck,
} from 'lucide-react'
import { Panel } from '../components/Panel'
import { formatCurrency } from '../lib/format'
import { getCards } from '../server/banking.functions'

export const Route = createFileRoute('/cards')({
  component: CardsPage,
  loader: async () => {
    const cards = await getCards()
    return { cards }
  },
})

const cardGradients: Record<string, string> = {
  emerald: 'from-brand-600 via-brand-700 to-brand-900',
  violet: 'from-violet-600 via-violet-700 to-indigo-900',
  slate: 'from-ink-800 via-ink-900 to-ink-950',
  amber: 'from-amber-500 via-amber-600 to-orange-700',
}

function CardsPage() {
  const { cards } = Route.useLoaderData()

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink-900 sm:text-3xl">
            Cards
          </h1>
          <p className="text-sm text-ink-500">
            {cards.length} active cards linked to your accounts
          </p>
        </div>
        <button className="inline-flex items-center gap-2 self-start rounded-lg bg-brand-600 px-3 py-2 text-sm font-semibold text-white hover:bg-brand-700">
          <Plus className="h-4 w-4" />
          Request a card
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Panel title="Your cards" icon={CreditCard} bodyClassName="space-y-4">
            {cards.map((card) => {
              const gradient =
                cardGradients[card.color] ?? cardGradients.slate
              const used = card.limit
                ? Number(card.limit) - Number(card.accountAvailable ?? card.limit)
                : 0
              const limit = card.limit ? Number(card.limit) : 0
              return (
                <div
                  key={card.id}
                  className="rounded-2xl border border-ink-100 bg-white p-4"
                >
                  <div className="flex flex-col gap-4 sm:flex-row">
                    <div
                      className={`relative h-44 w-full overflow-hidden rounded-xl bg-gradient-to-br ${gradient} p-4 text-white sm:w-72`}
                    >
                      <div className="absolute -right-6 -top-6 h-28 w-28 rounded-full bg-white/10" />
                      <div className="relative flex items-start justify-between">
                        <div>
                          <p className="text-xs uppercase tracking-wider text-white/70">
                            YourBank
                          </p>
                          <p className="mt-6 text-sm font-medium text-white/90">
                            {card.accountName}
                          </p>
                        </div>
                        <Plane className="h-4 w-4 text-white/70" />
                      </div>
                      <p className="relative mt-4 text-base font-semibold tracking-[0.2em] text-white">
                        •••• •••• •••• {card.mask}
                      </p>
                      <div className="relative mt-3 flex items-end justify-between">
                        <div>
                          <p className="text-[10px] uppercase text-white/60">
                            Cardholder
                          </p>
                          <p className="text-xs font-medium">{card.holder}</p>
                        </div>
                        <div>
                          <p className="text-[10px] uppercase text-white/60">
                            Expires
                          </p>
                          <p className="text-xs font-medium">{card.expiry}</p>
                        </div>
                        <span className="text-xs font-bold uppercase italic">
                          {card.brand}
                        </span>
                      </div>
                    </div>

                    <div className="flex-1">
                      <p className="text-sm font-semibold text-ink-900">
                        {card.accountName}
                      </p>
                      <p className="text-xs text-ink-400">
                        {card.brand.toUpperCase()} · {card.holder}
                      </p>

                      {card.limit && (
                        <div className="mt-4">
                          <div className="flex justify-between text-xs">
                            <span className="text-ink-500">
                              {formatCurrency(used)} used
                            </span>
                            <span className="text-ink-500">
                              {formatCurrency(limit)} limit
                            </span>
                          </div>
                          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-ink-100">
                            <div
                              className="h-full rounded-full bg-brand-500"
                              style={{
                                width: `${Math.min(100, limit ? (used / limit) * 100 : 0)}%`,
                              }}
                            />
                          </div>
                        </div>
                      )}

                      <div className="mt-4 grid grid-cols-3 gap-2">
                        <CardAction icon={Snowflake} label="Freeze" />
                        <CardAction icon={Eye} label="Details" />
                        <CardAction icon={Settings2} label="Settings" />
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
            <button className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-ink-200 p-6 text-sm font-medium text-ink-400 hover:border-brand-400 hover:bg-brand-50/40 hover:text-brand-700">
              <Plus className="h-4 w-4" />
              Order a new card
            </button>
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel title="Card controls" icon={ShieldCheck}>
            <ul className="space-y-3 text-sm">
              <ControlRow label="Contactless payments" enabled />
              <ControlRow label="Online purchases" enabled />
              <ControlRow label="International transactions" enabled={false} />
              <ControlRow label="ATM withdrawals" enabled />
            </ul>
          </Panel>

          <Panel title="Lost or stolen?" icon={ShieldCheck}>
            <p className="text-sm text-ink-500">
              Instantly freeze your card to prevent unauthorized use. A
              replacement ships in 2–3 business days.
            </p>
            <Link
              to="/support"
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-rose-600 px-3 py-2 text-sm font-semibold text-white hover:bg-rose-700"
            >
              Report card lost
            </Link>
          </Panel>
        </div>
      </div>
    </div>
  )
}

function CardAction({
  icon: Icon,
  label,
}: {
  icon: typeof CreditCard
  label: string
}) {
  return (
    <button className="flex flex-col items-center gap-1 rounded-lg border border-ink-100 px-2 py-3 text-xs font-medium text-ink-600 hover:border-ink-200 hover:bg-ink-50">
      <Icon className="h-4 w-4" />
      {label}
    </button>
  )
}

function ControlRow({ label, enabled }: { label: string; enabled: boolean }) {
  return (
    <li className="flex items-center justify-between">
      <span className="text-ink-700">{label}</span>
      <span
        className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
          enabled ? 'bg-brand-600' : 'bg-ink-200'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
            enabled ? 'translate-x-4' : 'translate-x-0.5'
          }`}
        />
      </span>
    </li>
  )
}
