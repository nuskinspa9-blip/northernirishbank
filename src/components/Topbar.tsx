import { Link, useRouterState } from '@tanstack/react-router'
import { Bell, Search, Menu } from 'lucide-react'
import { primaryNav } from './Sidebar'
import { useState } from 'react'

export function Topbar() {
  const path = useRouterState({ select: (s) => s.location.pathname })
  const [mobileOpen, setMobileOpen] = useState(false)

  const isActive = (to: string) =>
    to === '/' ? path === '/' : path.startsWith(to)

  return (
    <header className="sticky top-0 z-30 border-b border-ink-100 bg-white/80 backdrop-blur">
      <div className="flex h-16 items-center gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5 lg:hidden">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white text-xs font-bold">
            YB
          </div>
          <span className="text-sm font-semibold text-ink-900">YourBank</span>
        </div>

        <div className="hidden md:flex flex-1 max-w-md">
          <div className="relative w-full">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input
              type="search"
              placeholder="Search transactions, payees…"
              className="w-full rounded-lg border border-ink-100 bg-ink-50 py-2 pl-9 pr-3 text-sm text-ink-900 placeholder:text-ink-400 focus:border-brand-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-100"
            />
          </div>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <button className="relative flex h-9 w-9 items-center justify-center rounded-lg text-ink-500 hover:bg-ink-50">
            <Bell className="h-[18px] w-[18px]" />
            <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-amber-500" />
          </button>
          <div className="hidden sm:flex items-center gap-2 rounded-lg border border-ink-100 bg-white py-1.5 pl-1.5 pr-3">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-brand-100 text-xs font-semibold text-brand-700">
              AM
            </div>
            <div className="leading-tight">
              <p className="text-xs font-semibold text-ink-900">Alex Morgan</p>
              <p className="text-[11px] text-ink-400">Premium tier</p>
            </div>
          </div>
          <button
            className="lg:hidden flex h-9 w-9 items-center justify-center rounded-lg text-ink-500 hover:bg-ink-50"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav className="lg:hidden border-t border-ink-100 bg-white px-4 py-3">
          <div className="grid grid-cols-2 gap-2">
            {primaryNav.map((item) => {
              const active = isActive(item.to)
              return (
                <Link
                  key={item.to}
                  to={item.to as never}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${
                    active
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-ink-600 hover:bg-ink-50'
                  }`}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
              )
            })}
          </div>
        </nav>
      )}
    </header>
  )
}
