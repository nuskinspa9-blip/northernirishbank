import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import {
  Settings,
  User,
  Bell,
  ShieldCheck,
  Globe,
  KeyRound,
} from 'lucide-react'
import { Panel } from '../components/Panel'

export const Route = createFileRoute('/settings')({
  component: SettingsPage,
})

function SettingsPage() {
  const [notifyTxns, setNotifyTxns] = useState(true)
  const [notifyLarge, setNotifyLarge] = useState(true)
  const [notifyMarketing, setNotifyMarketing] = useState(false)
  const [twoFactor, setTwoFactor] = useState(true)
  const [biometric, setBiometric] = useState(false)

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink-900 sm:text-3xl">
          Settings
        </h1>
        <p className="text-sm text-ink-500">
          Manage your profile, security, and notification preferences.
        </p>
      </div>

      <Panel title="Profile" icon={User}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Full name" defaultValue="Alex Morgan" />
          <Field label="Email" defaultValue="alex.morgan@yourbank.app" />
          <Field label="Phone" defaultValue="+1 (415) 555-0182" />
          <Field label="Address" defaultValue="428 Linden St, San Francisco, CA" />
        </div>
        <div className="mt-4 flex justify-end">
          <button className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">
            Save changes
          </button>
        </div>
      </Panel>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Panel title="Security" icon={ShieldCheck}>
          <ul className="space-y-4">
            <ToggleRow
              label="Two-factor authentication"
              description="Require a code at sign-in"
              enabled={twoFactor}
              onToggle={() => setTwoFactor((v) => !v)}
            />
            <ToggleRow
              label="Biometric login"
              description="Use Face ID or fingerprint"
              enabled={biometric}
              onToggle={() => setBiometric((v) => !v)}
            />
            <li className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-ink-900">Password</p>
                <p className="text-xs text-ink-400">Last changed 3 months ago</p>
              </div>
              <button className="inline-flex items-center gap-1.5 rounded-lg border border-ink-200 px-3 py-1.5 text-xs font-semibold text-ink-700 hover:bg-ink-50">
                <KeyRound className="h-3.5 w-3.5" />
                Update
              </button>
            </li>
          </ul>
        </Panel>

        <Panel title="Notifications" icon={Bell}>
          <ul className="space-y-4">
            <ToggleRow
              label="Transaction alerts"
              description="Every purchase and deposit"
              enabled={notifyTxns}
              onToggle={() => setNotifyTxns((v) => !v)}
            />
            <ToggleRow
              label="Large purchases"
              description="Alerts over $500"
              enabled={notifyLarge}
              onToggle={() => setNotifyLarge((v) => !v)}
            />
            <ToggleRow
              label="Product updates"
              description="New features and offers"
              enabled={notifyMarketing}
              onToggle={() => setNotifyMarketing((v) => !v)}
            />
          </ul>
        </Panel>
      </div>

      <Panel title="Preferences" icon={Globe}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <SelectField
            label="Currency"
            defaultValue="USD"
            options={['USD', 'EUR', 'GBP', 'JPY']}
          />
          <SelectField
            label="Language"
            defaultValue="English"
            options={['English', 'Español', 'Français', 'Deutsch']}
          />
          <SelectField
            label="Time format"
            defaultValue="12-hour"
            options={['12-hour', '24-hour']}
          />
        </div>
      </Panel>

      <Panel title="Danger zone" icon={Settings}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-ink-900">Close account</p>
            <p className="text-xs text-ink-400">
              Permanently close your YourBank account. This cannot be undone.
            </p>
          </div>
          <button className="rounded-lg border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50">
            Close account
          </button>
        </div>
      </Panel>
    </div>
  )
}

function Field({ label, defaultValue }: { label: string; defaultValue: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-500">
        {label}
      </span>
      <input
        type="text"
        defaultValue={defaultValue}
        className="w-full rounded-lg border border-ink-200 bg-white px-3 py-2 text-sm text-ink-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
      />
    </label>
  )
}

function SelectField({
  label,
  defaultValue,
  options,
}: {
  label: string
  defaultValue: string
  options: string[]
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-500">
        {label}
      </span>
      <select
        defaultValue={defaultValue}
        className="w-full rounded-lg border border-ink-200 bg-white px-3 py-2 text-sm text-ink-900 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
      >
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  )
}

function ToggleRow({
  label,
  description,
  enabled,
  onToggle,
}: {
  label: string
  description: string
  enabled: boolean
  onToggle: () => void
}) {
  return (
    <li className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-ink-900">{label}</p>
        <p className="text-xs text-ink-400">{description}</p>
      </div>
      <button
        type="button"
        onClick={onToggle}
        className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
          enabled ? 'bg-brand-600' : 'bg-ink-200'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
            enabled ? 'translate-x-4' : 'translate-x-0.5'
          }`}
        />
      </button>
    </li>
  )
}
