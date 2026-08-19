import { HeadContent, Scripts, createRootRoute } from '@tanstack/react-router'
import { AppShell } from '../components/AppShell'

import '../styles.css'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'YourBank — Personal banking, reimagined' },
      {
        name: 'description',
        content:
          'YourBank personal banking dashboard. Track accounts, transfers, transactions, and cards in one place.',
      },
    ],
  }),
  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <AppShell>{children}</AppShell>
        <Scripts />
      </body>
    </html>
  )
}
