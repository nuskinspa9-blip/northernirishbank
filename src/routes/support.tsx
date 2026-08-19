import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import {
  LifeBuoy,
  MessageSquare,
  Phone,
  Mail,
  Search,
  ChevronRight,
  Clock,
} from 'lucide-react'
import { Panel } from '../components/Panel'

export const Route = createFileRoute('/support')({
  component: SupportPage,
})

const faqs = [
  {
    q: 'How do I reset my password?',
    a: 'Visit Settings → Security → Update password. A verification code is sent to your phone.',
  },
  {
    q: 'When do deposits clear?',
    a: 'ACH deposits typically clear within 1–2 business days. Wire transfers settle same day.',
  },
  {
    q: 'Are my deposits insured?',
    a: 'Yes. YourBank deposits are FDIC-insured up to $250,000 per depositor.',
  },
  {
    q: 'How do I report a suspicious transaction?',
    a: 'Open the transaction in Activity and tap "Report issue", or call our 24/7 fraud line.',
  },
  {
    q: 'Can I open a joint account?',
    a: 'Yes — request "Open account" from the Accounts page and choose the joint option.',
  },
]

function SupportPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0)
  const [query, setQuery] = useState('')

  const filtered = faqs.filter(
    (f) =>
      f.q.toLowerCase().includes(query.toLowerCase()) ||
      f.a.toLowerCase().includes(query.toLowerCase()),
  )

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink-900 sm:text-3xl">
          Support
        </h1>
        <p className="text-sm text-ink-500">
          We're here 24/7. Find answers or reach a human in seconds.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <ContactCard
          icon={MessageSquare}
          title="Live chat"
          detail="Avg wait: under 1 min"
          tint="bg-brand-50 text-brand-700"
        />
        <ContactCard
          icon={Phone}
          title="Call us"
          detail="+1 (800) 555-YRBK"
          tint="bg-violet-50 text-violet-700"
        />
        <ContactCard
          icon={Mail}
          title="Email"
          detail="help@yourbank.app"
          tint="bg-amber-50 text-amber-700"
        />
      </div>

      <Panel title="Frequently asked" icon={Search}>
        <div className="relative mb-4">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search help articles…"
            className="w-full rounded-lg border border-ink-200 bg-white py-2.5 pl-9 pr-3 text-sm focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
          />
        </div>
        <ul className="divide-y divide-ink-50">
          {filtered.length === 0 ? (
            <li className="py-6 text-center text-sm text-ink-400">
              No articles match your search.
            </li>
          ) : (
            filtered.map((f, i) => (
              <li key={f.q}>
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="flex w-full items-center justify-between py-3 text-left"
                >
                  <span className="text-sm font-medium text-ink-900">{f.q}</span>
                  <ChevronRight
                    className={`h-4 w-4 text-ink-400 transition-transform ${
                      openFaq === i ? 'rotate-90' : ''
                    }`}
                  />
                </button>
                {openFaq === i && (
                  <p className="pb-4 text-sm text-ink-500">{f.a}</p>
                )}
              </li>
            ))
          )}
        </ul>
      </Panel>

      <Panel title="Support hours" icon={Clock}>
        <ul className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
          <li className="flex justify-between">
            <span className="text-ink-500">Live chat</span>
            <span className="font-medium text-ink-900">24/7</span>
          </li>
          <li className="flex justify-between">
            <span className="text-ink-500">Phone support</span>
            <span className="font-medium text-ink-900">24/7</span>
          </li>
          <li className="flex justify-between">
            <span className="text-ink-500">Email replies</span>
            <span className="font-medium text-ink-900">Within 4 hours</span>
          </li>
          <li className="flex justify-between">
            <span className="text-ink-500">Branch appointments</span>
            <span className="font-medium text-ink-900">Mon–Sat, 9–6 PT</span>
          </li>
        </ul>
      </Panel>

      <Panel title="Still need help?" icon={LifeBuoy}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-ink-500">
            Send us a message and an advisor will follow up.
          </p>
          <button className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">
            Open a ticket
          </button>
        </div>
      </Panel>
    </div>
  )
}

function ContactCard({
  icon: Icon,
  title,
  detail,
  tint,
}: {
  icon: typeof LifeBuoy
  title: string
  detail: string
  tint: string
}) {
  return (
    <button className="flex items-center gap-3 rounded-2xl border border-ink-100 bg-white p-4 text-left hover:border-ink-200 hover:shadow-sm">
      <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${tint}`}>
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <p className="text-sm font-semibold text-ink-900">{title}</p>
        <p className="text-xs text-ink-400">{detail}</p>
      </div>
    </button>
  )
}
