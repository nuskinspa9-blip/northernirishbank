import { createServerFn } from '@tanstack/react-start'
import { db } from '../../db/index.js'
import {
  accounts,
  transactions,
  cards,
  payees,
  type Account,
  type Transaction,
  type Card,
  type Payee,
} from '../../db/schema.js'
import { eq, desc, sql, and, gte, lt, asc } from 'drizzle-orm'

export type AccountWithRelations = Account & {
  cardCount: number
}

export type DashboardSummary = {
  netWorth: number
  totalBalance: number
  totalCredit: number
  monthlyIncome: number
  monthlySpending: number
  spendingChange: number
  savingsRate: number
  accountCount: number
  transactionCount: number
}

export type MonthlyPoint = {
  month: string
  income: number
  spending: number
}

export type CategorySlice = {
  category: string
  amount: number
}

export type RecentActivity = {
  id: number
  name: string
  merchant: string | null
  category: string
  amount: string
  date: string
  accountName: string
  accountMask: string
  accountColor: string
}

export const getAccounts = createServerFn({ method: 'GET' }).handler(
  async (): Promise<AccountWithRelations[]> => {
    const rows = await db
      .select({
        account: accounts,
        cardCount: sql<number>`count(${cards.id})`.as('card_count'),
      })
      .from(accounts)
      .leftJoin(cards, eq(cards.accountId, accounts.id))
      .groupBy(accounts.id)
      .orderBy(asc(accounts.id))

    return rows.map((r) => ({
      ...r.account,
      cardCount: Number(r.cardCount),
    }))
  },
)

export const getAccount = createServerFn({ method: 'GET' })
  .inputValidator((data: { id: number }) => data)
  .handler(async ({ data }): Promise<Account | null> => {
    const [row] = await db
      .select()
      .from(accounts)
      .where(eq(accounts.id, data.id))
    return row ?? null
  })

export const getDashboardSummary = createServerFn({ method: 'GET' }).handler(
  async (): Promise<DashboardSummary> => {
    const allAccounts = await db.select().from(accounts)
    const now = new Date()
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    const nextMonthStart = new Date(now.getFullYear(), now.getMonth() + 1, 1)

    const totalBalance = allAccounts
      .filter((a) => a.type !== 'credit')
      .reduce((sum, a) => sum + Number(a.balance), 0)
    const totalCredit = allAccounts
      .filter((a) => a.type === 'credit')
      .reduce((sum, a) => sum + Number(a.balance), 0)

    const monthTxns = await db
      .select()
      .from(transactions)
      .where(and(gte(transactions.date, monthStart), lt(transactions.date, nextMonthStart)))
    const lastMonthTxns = await db
      .select()
      .from(transactions)
      .where(
        and(
          gte(transactions.date, lastMonthStart),
          lt(transactions.date, monthStart),
        ),
      )

    const monthlyIncome = monthTxns
      .filter((t) => Number(t.amount) > 0)
      .reduce((s, t) => s + Number(t.amount), 0)
    const monthlySpending = monthTxns
      .filter((t) => Number(t.amount) < 0)
      .reduce((s, t) => s + Number(t.amount), 0)
    const lastMonthSpending = lastMonthTxns
      .filter((t) => Number(t.amount) < 0)
      .reduce((s, t) => s + Number(t.amount), 0)

    const spendingChange =
      lastMonthSpending !== 0
        ? ((monthlySpending - lastMonthSpending) / Math.abs(lastMonthSpending)) * 100
        : 0

    const savingsRate =
      monthlyIncome > 0
        ? ((monthlyIncome + monthlySpending) / monthlyIncome) * 100
        : 0

    const transactionCount = await db
      .select({ count: sql<number>`count(*)` })
      .from(transactions)

    return {
      netWorth: totalBalance - Math.abs(totalCredit),
      totalBalance,
      totalCredit: Math.abs(totalCredit),
      monthlyIncome,
      monthlySpending,
      spendingChange,
      savingsRate: Math.max(0, savingsRate),
      accountCount: allAccounts.length,
      transactionCount: Number(transactionCount[0]?.count ?? 0),
    }
  },
)

export const getMonthlyCashflow = createServerFn({ method: 'GET' }).handler(
  async (): Promise<MonthlyPoint[]> => {
    const now = new Date()
    const start = new Date(now.getFullYear(), now.getMonth() - 5, 1)

    const rows = await db
      .select({
        date: transactions.date,
        amount: transactions.amount,
      })
      .from(transactions)
      .where(gte(transactions.date, start))

    const points: MonthlyPoint[] = []
    for (let i = 5; i >= 0; i--) {
      const monthDate = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 1)
      const label = monthDate.toLocaleString('en-US', { month: 'short' })
      const monthRows = rows.filter((r) => {
        const d = new Date(r.date)
        return d >= monthDate && d < monthEnd
      })
      const income = monthRows
        .filter((r) => Number(r.amount) > 0)
        .reduce((s, r) => s + Number(r.amount), 0)
      const spending = monthRows
        .filter((r) => Number(r.amount) < 0)
        .reduce((s, r) => s + Number(r.amount), 0)
      points.push({ month: label, income, spending: Math.abs(spending) })
    }
    return points
  },
)

export const getSpendingByCategory = createServerFn({ method: 'GET' }).handler(
  async (): Promise<CategorySlice[]> => {
    const now = new Date()
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)

    const rows = await db
      .select({
        category: transactions.category,
        amount: transactions.amount,
      })
      .from(transactions)
      .where(and(gte(transactions.date, monthStart), lt(transactions.amount, 0)))

    const map = new Map<string, number>()
    for (const r of rows) {
      const current = map.get(r.category) ?? 0
      map.set(r.category, current + Math.abs(Number(r.amount)))
    }
    return Array.from(map.entries())
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount)
  },
)

export const getRecentActivity = createServerFn({ method: 'GET' })
  .inputValidator((data: { limit?: number }) => data)
  .handler(async ({ data }): Promise<RecentActivity[]> => {
    const limit = data.limit ?? 8
    const rows = await db
      .select({
        id: transactions.id,
        name: transactions.name,
        merchant: transactions.merchant,
        category: transactions.category,
        amount: transactions.amount,
        date: transactions.date,
        accountName: accounts.name,
        accountMask: accounts.mask,
        accountColor: accounts.color,
      })
      .from(transactions)
      .innerJoin(accounts, eq(transactions.accountId, accounts.id))
      .orderBy(desc(transactions.date))
      .limit(limit)

    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      merchant: r.merchant,
      category: r.category,
      amount: String(r.amount),
      date: r.date.toISOString(),
      accountName: r.accountName,
      accountMask: r.accountMask,
      accountColor: r.accountColor,
    }))
  })

export const getAccountTransactions = createServerFn({ method: 'GET' })
  .inputValidator((data: { accountId: number; limit?: number }) => data)
  .handler(async ({ data }): Promise<Transaction[]> => {
    const limit = data.limit ?? 50
    const rows = await db
      .select()
      .from(transactions)
      .where(eq(transactions.accountId, data.accountId))
      .orderBy(desc(transactions.date))
      .limit(limit)
    return rows
  })

export const getAllTransactions = createServerFn({ method: 'GET' })
  .inputValidator(
    (data: { limit?: number; category?: string } | undefined) =>
      data ?? {},
  )
  .handler(
    async ({
      data,
    }): Promise<
      (Transaction & {
        accountName: string
        accountMask: string
        accountColor: string
      })[]
    > => {
      const limit = data?.limit ?? 100
      const category = data?.category && data.category !== 'all' ? data.category : null

      const rows = await db
        .select({
          transaction: transactions,
          accountName: accounts.name,
          accountMask: accounts.mask,
          accountColor: accounts.color,
        })
        .from(transactions)
        .innerJoin(accounts, eq(transactions.accountId, accounts.id))
        .where(
          category ? eq(transactions.category, category as never) : undefined,
        )
        .orderBy(desc(transactions.date))
        .limit(limit)

      return rows.map((r) => ({
        ...r.transaction,
        accountName: r.accountName,
        accountMask: r.accountMask,
        accountColor: r.accountColor,
      }))
    },
  )

export const getCards = createServerFn({ method: 'GET' }).handler(
  async (): Promise<
    (Card & { accountName: string; accountAvailable: string })[]
  > => {
    const rows = await db
      .select({
        card: cards,
        accountName: accounts.name,
        accountAvailable: accounts.available,
      })
      .from(cards)
      .innerJoin(accounts, eq(cards.accountId, accounts.id))
      .orderBy(asc(cards.id))
    return rows.map((r) => ({
      ...r.card,
      accountName: r.accountName,
      accountAvailable: r.accountAvailable,
    }))
  },
)

export const getPayees = createServerFn({ method: 'GET' }).handler(
  async (): Promise<Payee[]> => {
    return db.select().from(payees).orderBy(desc(payees.lastUsed))
  },
)

export const transferFunds = createServerFn({ method: 'POST' })
  .inputValidator(
    (data: {
      fromAccountId: number
      toAccountId: number
      amount: number
      note?: string
    }) => data,
  )
  .handler(async ({ data }) => {
    if (data.fromAccountId === data.toAccountId) {
      throw new Error('Cannot transfer to the same account.')
    }
    if (!data.amount || data.amount <= 0) {
      throw new Error('Amount must be greater than zero.')
    }

    const [fromAccount] = await db
      .select()
      .from(accounts)
      .where(eq(accounts.id, data.fromAccountId))
    const [toAccount] = await db
      .select()
      .from(accounts)
      .where(eq(accounts.id, data.toAccountId))

    if (!fromAccount || !toAccount) {
      throw new Error('Account not found.')
    }

    const amount = data.amount.toFixed(2)

    await db
      .update(accounts)
      .set({
        balance: (Number(fromAccount.balance) - data.amount).toFixed(2),
        available: (Number(fromAccount.available) - data.amount).toFixed(2),
      })
      .where(eq(accounts.id, data.fromAccountId))

    await db
      .update(accounts)
      .set({
        balance: (Number(toAccount.balance) + data.amount).toFixed(2),
        available: (Number(toAccount.available) + data.amount).toFixed(2),
      })
      .where(eq(accounts.id, data.toAccountId))

    const now = new Date()
    const note = data.note?.trim()

    await db.insert(transactions).values([
      {
        accountId: data.fromAccountId,
        name: note
          ? `Transfer to ${toAccount.name} • ${note}`
          : `Transfer to ${toAccount.name}`,
        merchant: toAccount.name,
        category: 'transfer',
        amount: `-${amount}`,
        date: now,
        pending: false,
      },
      {
        accountId: data.toAccountId,
        name: note
          ? `Transfer from ${fromAccount.name} • ${note}`
          : `Transfer from ${fromAccount.name}`,
        merchant: fromAccount.name,
        category: 'transfer',
        amount,
        date: now,
        pending: false,
      },
    ])

    return { success: true }
  })
