# YourBank

A personal banking web application built with TanStack Start, React 19, and
Netlify Database. It ships with a seeded Postgres database containing demo
accounts, cards, payees, and ~3 months of transactions, and a full UI for
reviewing balances, browsing activity, moving money, and managing cards.

## Features

- **Dashboard** — net worth, monthly income/spending, 6-month cashflow chart,
  spending-by-category donut, savings-rate ring, and recent activity.
- **Accounts** — gradient cards for each checking/savings/credit account with a
  net-worth summary. Click through to an account detail view with transactions
  and credit utilization.
- **Transfer** — move money between your own accounts or to a saved payee. The
  form validates input, updates balances, and writes mirrored transfer
  transactions.
- **Transactions** — searchable, category-filterable history grouped by day,
  with money-in/money-out summaries.
- **Cards** — visual card front, credit utilization, and quick controls (freeze,
  details, settings).
- **Settings & Support** — profile, security toggles, notification preferences,
  and an FAQ/support center.

## Tech stack

| Layer | Technology |
|-------|------------|
| Framework | TanStack Start |
| Frontend | React 19, TanStack Router v1 |
| Build | Vite 7 |
| Styling | Tailwind CSS 4 (custom `brand`/`ink` palettes) |
| Charts | Chart.js + react-chartjs-2 |
| Icons | lucide-react |
| Database | Netlify Database (managed Postgres) via Drizzle ORM (`@beta`) |
| Language | TypeScript 5.9 (strict mode) |
| Deployment | Netlify |

## Getting started

Install dependencies:

```bash
npm install
```

Run the dev server:

```bash
npm run dev
```

The app is available at http://localhost:3000. On first load the dashboard
loader calls `ensureSeedData`, an idempotent server function that populates the
database with demo accounts, cards, payees, and ~3 months of transactions if it
is empty.

For local emulation of Netlify features (database, functions), use:

```bash
netlify dev --port 8889
```

## Database

The schema is defined in `db/schema.ts` using Drizzle ORM and covers four
tables: `accounts`, `transactions`, `cards`, and `payees`. Migrations are
generated with Drizzle Kit and applied automatically by Netlify on deploy.

To change the schema:

1. Edit `db/schema.ts`.
2. Generate a migration:
   ```bash
   npm run db:generate -- --name <descriptive_slug>
   ```
3. Commit the new migration under `netlify/database/migrations/`.

> Drizzle ORM and Drizzle Kit must use the `@beta` dist-tag — the Netlify
> Database adapter only ships on that release line.

## Project structure

```
db/                  Drizzle schema + client
netlify/database/    SQL migrations (auto-applied on deploy)
src/components/      Reusable UI (AppShell, AccountCard, TransactionRow, …)
src/lib/             cn(), formatters, Chart.js registration
src/routes/          File-based routes (dashboard, accounts, transfer, …)
src/server/          Server functions (data access + seeding)
```

## Deployment

Push to your Netlify-connected repository. `netlify.toml` configures the build
(`vite build`) and publish directory (`dist/client`). Netlify provisions the
database on first connection and applies pending migrations automatically
before each deploy is published.
