import type { LucideIcon } from 'lucide-react'
import {
  LayoutDashboard,
  Wallet,
  ArrowLeftRight,
  Receipt,
  CreditCard,
  Settings,
  LifeBuoy,
} from 'lucide-react'
import { Link } from '@tanstack/react-router'

export type NavItem = {
  label: string
  to: string
  icon: LucideIcon
}

export const primaryNav: NavItem[] = [
  { label: 'Overview', to: '/', icon: LayoutDashboard },
  { label: 'Accounts', to: '/accounts', icon: Wallet },
  { label: 'Transfer', to: '/transfer', icon: ArrowLeftRight },
  { label: 'Transactions', to: '/transactions', icon: Receipt },
  { label: 'Cards', to: '/cards', icon: CreditCard },
]

export const secondaryNav: NavItem[] = [
  { label: 'Settings', to: '/settings', icon: Settings },
  { label: 'Support', to: '/support', icon: LifeBuoy },
]

export function Sidebar({
  activePath,
}: {
  activePath: string
}) {
  const isActive = (to: string) =>
    to === '/' ? activePath === '/' : activePath.startsWith(to)

  return (
    <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-ink-100 bg-white">
      <div className="flex h-16 items-center gap-2.5 px-6 border-b border-ink-100">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white font-bold">
          YB
        </div>
        <div className="leading-tight">
          <p className="text-sm font-semibold text-ink-900">YourBank</p>
          <p className="text-[11px] text-ink-400">Personal banking</p>
        </div>
      </div>

      <nav className="flex-1 px-3 py-6 space-y-1">
        <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-ink-400">
          Banking
        </p>
        {primaryNav.map((item) => {
          const active = isActive(item.to)
          return (
            <Link
              key={item.to}
              to={item.to as never}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? 'bg-brand-50 text-brand-700'
                  : 'text-ink-500 hover:bg-ink-50 hover:text-ink-900'
              }`}
            >
              <item.icon className="h-[18px] w-[18px]" />
              {item.label}
            </Link>
          )
        })}

        <p className="px-3 pt-6 pb-2 text-[11px] font-semibold uppercase tracking-wider text-ink-400">
          Account
        </p>
        {secondaryNav.map((item) => {
          const active = isActive(item.to)
          return (
            <Link
              key={item.to}
              to={item.to as never}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? 'bg-brand-50 text-brand-700'
                  : 'text-ink-500 hover:bg-ink-50 hover:text-ink-900'
              }`}
            >
              <item.icon className="h-[18px] w-[18px]" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="m-3 rounded-xl bg-gradient-to-br from-brand-600 to-brand-800 p-4 text-white">
        <p className="text-sm font-semibold">Premium upgrade</p>
        <p className="mt-1 text-xs text-brand-100">
          Unlock higher yields, zero fees, and dedicated support.
        </p>
        <button className="mt-3 w-full rounded-lg bg-white/15 px-3 py-2 text-xs font-semibold backdrop-blur hover:bg-white/25">
          Explore plans
        </button>
      </div>
    </aside>
  )
}
