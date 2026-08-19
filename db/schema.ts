import {
  pgTable,
  serial,
  text,
  timestamp,
  integer,
  numeric,
  boolean,
  pgEnum,
} from 'drizzle-orm/pg-core'

export const accountTypeEnum = pgEnum('account_type', [
  'checking',
  'savings',
  'credit',
])

export const transactionCategoryEnum = pgEnum('transaction_category', [
  'income',
  'groceries',
  'dining',
  'transport',
  'utilities',
  'shopping',
  'entertainment',
  'health',
  'transfer',
  'fees',
  'other',
])

export const accounts = pgTable('accounts', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  type: accountTypeEnum('type').notNull(),
  mask: text('mask').notNull(),
  balance: numeric('balance', { precision: 12, scale: 2 }).notNull().default('0'),
  available: numeric('available', { precision: 12, scale: 2 }).notNull().default('0'),
  currency: text('currency').notNull().default('USD'),
  institution: text('institution').notNull().default('YourBank'),
  color: text('color').notNull().default('emerald'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const transactions = pgTable('transactions', {
  id: serial('id').primaryKey(),
  accountId: integer('account_id')
    .notNull()
    .references(() => accounts.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  merchant: text('merchant'),
  category: transactionCategoryEnum('category').notNull().default('other'),
  amount: numeric('amount', { precision: 12, scale: 2 }).notNull(),
  date: timestamp('date').notNull(),
  pending: boolean('pending').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const cards = pgTable('cards', {
  id: serial('id').primaryKey(),
  accountId: integer('account_id')
    .notNull()
    .references(() => accounts.id, { onDelete: 'cascade' }),
  holder: text('holder').notNull(),
  mask: text('mask').notNull(),
  brand: text('brand').notNull().default('visa'),
  expiry: text('expiry').notNull(),
  color: text('color').notNull().default('slate'),
  limit: numeric('limit', { precision: 12, scale: 2 }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const payees = pgTable('payees', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  handle: text('handle').notNull(),
  bank: text('bank').notNull().default('YourBank'),
  lastUsed: timestamp('last_used'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export type Account = typeof accounts.$inferSelect
export type NewAccount = typeof accounts.$inferInsert
export type Transaction = typeof transactions.$inferSelect
export type NewTransaction = typeof transactions.$inferInsert
export type Card = typeof cards.$inferSelect
export type NewCard = typeof cards.$inferInsert
export type Payee = typeof payees.$inferSelect
export type NewPayee = typeof payees.$inferInsert
