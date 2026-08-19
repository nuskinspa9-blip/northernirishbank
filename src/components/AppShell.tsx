import { useRouterState } from '@tanstack/react-router'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = useRouterState({ select: (s) => s.location.pathname })
  return (
    <div className="flex min-h-screen bg-ink-50">
      <Sidebar activePath={path} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
        <footer className="border-t border-ink-100 bg-white px-6 py-4 text-center text-xs text-ink-400">
          YourBank • Member FDIC • Equal Housing Lender · Demo banking
          experience
        </footer>
      </div>
    </div>
  )
}
