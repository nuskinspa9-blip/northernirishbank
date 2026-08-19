# AGENTS.md

This document provides an overview of the project structure for developers and AI agents working on this codebase.

## Project Overview

YourBank is a personal banking web application. It presents a dashboard for managing
accounts, cards, transactions, and transfers, backed by a persistent Postgres
database (Netlify Database) seeded with realistic demo data on first load.

### Tech Stack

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

## Directory Structure

```
├── db/
│   ├── schema.ts        # Drizzle schema: accounts, transactions, cards, payees
│   └── index.ts         # Drizzle client using the Netlify Database adapter
├── netlify/
│   └── database/
│       └── migrations/  # SQL migrations applied automatically on deploy
├── public/
│   ├── favicon.ico
│   └── tanstack-circle-logo.png
├── src/
│   ├── components/
│   │   ├── AppShell.tsx       # Sidebar + Topbar layout wrapper
│   │   ├── Sidebar.tsx        # Primary + secondary navigation
│   │   ├── Topbar.tsx         # Search, notifications, profile, mobile menu
│   │   ├── AccountCard.tsx    # Gradient account/card visual
│   │   ├── CategoryIcon.tsx   # Category metadata + icon renderer
│   │   ├── Panel.tsx          # Reusable card panel with optional header/action
│   │   ├── StatTile.tsx       # KPI tile used on dashboards
│   │   └── TransactionRow.tsx # Single transaction line item
│   ├── lib/
│   │   ├── charts.ts          # Registers Chart.js components once
│   │   ├── cn.ts              # clsx + tailwind-merge helper
│   │   └── format.ts          # Currency, date, and card formatting
│   ├── routes/
│   │   ├── __root.tsx               # Root layout: AppShell + metadata
│   │   ├── index.tsx                # Dashboard: stats, cashflow, categories
│   │   ├── accounts.tsx             # Accounts list + net worth summary
│   │   ├── accounts.$accountId.tsx  # Account detail with transactions
│   │   ├── transfer.tsx             # Transfer money between accounts/payees
│   │   ├── transactions.tsx         # Filterable transaction history
│   │   ├── cards.tsx                # Cards management with controls
│   │   ├── settings.tsx             # Profile, security, notifications
│   │   └── support.tsx              # Help center + FAQ
│   ├── server/
│   │   ├── banking.functions.ts  # All data-access server functions
│   │   └── seed.functions.ts     # ensureSeedData: idempotent demo seeding
│   ├── router.tsx
│   └── styles.css
├── drizzle.config.ts     # Points Drizzle Kit at db/schema.ts and migrations dir
├── netlify.toml
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## Key Concepts

### File-Based Routing (TanStack Router)

Routes live in `src/routes/` and the route tree is generated automatically at
build time into `src/routeTree.gen.ts`. Dynamic params use the `$param`
convention (e.g. `accounts.$accountId.tsx`).

### Server Functions (the data layer)

All database access happens through server functions in
`src/server/banking.functions.ts`. These are created with `createServerFn` from
`@tanstack/react-start` and called from route `loader`s and component handlers.
Loaders never touch the database directly.

The seed function (`ensureSeedData`) is invoked from the root dashboard loader.
It is idempotent: if accounts already exist it returns immediately, otherwise
it inserts demo accounts, cards, ~3 months of transactions, and payees.

### Database & Migrations

- Schema is the source of truth: `db/schema.ts`.
- Migrations live in `netlify/database/migrations/` and are applied
  automatically by Netlify during deploy.
- After changing the schema, run `npx drizzle-kit generate --name <slug>` to
  produce a new migration. Never edit applied migrations; roll forward instead.
- Drizzle ORM and Drizzle Kit MUST use the `@beta` dist-tag — the Netlify
  Database adapter only ships on that release line.

### Transfers

`transferFunds` is a POST server function that validates input, updates both
account balances, and writes two mirrored `transfer` transactions. It is called
from the transfer form and the page re-validates on success.

## Configuration Files

| File | Purpose |
|------|---------|
| `vite.config.ts` | Vite plugins: TanStack Start, Netlify, Tailwind |
| `tsconfig.json` | Strict TS, `@/*` alias for `src/*`, bundler resolution |
| `netlify.toml` | Build command, publish dir, dev server (port 8888 → 3000) |
| `drizzle.config.ts` | Drizzle Kit: schema path + migration output dir |
| `src/styles.css` | Tailwind import + `brand`/`ink` theme tokens |

## Development Commands

```bash
npm run dev           # Start dev server (port 3000)
npm run build         # Production build
npm run db:generate   # Generate a Drizzle migration (append -- --name <slug>)
```

For local emulation of Netlify features (database, functions), use:
`/opt/buildhome/node-deps/node_modules/.bin/netlify dev --port 8889`.

## Conventions

### Naming
- Components: PascalCase
- Utilities/hooks: camelCase
- Routes: kebab-case files, `$param` for dynamic segments

### Styling
- Tailwind utility classes with custom `brand` (green) and `ink` (slate) scales
- `cn()` helper in `src/lib/cn.ts` for conditional class merging
- Theme tokens defined as CSS custom properties in `src/styles.css`

### TypeScript
- Strict mode, `noUnusedLocals`, `noUnusedParameters`
- Type-only imports use the `type` keyword
- Database imports from `db/schema.js` include the `.js` extension (ESM)

### Server functions
- Use `.inputValidator(...)` for inputs (`.validator(...)` does not exist)
- Keep data-access logic in `*.functions.ts`; never import `db` from a route
  component directly
