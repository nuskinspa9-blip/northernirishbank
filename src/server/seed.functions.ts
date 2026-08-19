import { createServerFn } from '@tanstack/react-start'
import { db } from '../../db/index.js'
import {
  accounts,
  transactions,
  cards,
  payees,
} from '../../db/schema.js'
import { sql } from 'drizzle-orm'

export const ensureSeedData = createServerFn({ method: 'GET' }).handler(
  async () => {
    const accountCount = await db
      .select({ count: sql<number>`count(*)` })
      .from(accounts)

    if (Number(accountCount[0]?.count) > 0) {
      return { seeded: false, reason: 'already-populated' }
    }

    const now = new Date()

    const insertedAccounts = await db
      .insert(accounts)
      .values([
        {
          name: 'Everyday Checking',
          type: 'checking',
          mask: '4821',
          balance: '18420.55',
          available: '18420.55',
          currency: 'USD',
          institution: 'YourBank',
          color: 'emerald',
        },
        {
          name: 'High-Yield Savings',
          type: 'savings',
          mask: '9032',
          balance: '64210.00',
          available: '64210.00',
          currency: 'USD',
          institution: 'YourBank',
          color: 'violet',
        },
        {
          name: 'Platinum Credit',
          type: 'credit',
          mask: '1177',
          balance: '-2310.78',
          available: '7689.22',
          currency: 'USD',
          institution: 'YourBank',
          color: 'slate',
        },
        {
          name: 'Travel Rewards',
          type: 'credit',
          mask: '5544',
          balance: '-845.20',
          available: '9154.80',
          currency: 'USD',
          institution: 'YourBank',
          color: 'amber',
        },
      ])
      .returning({ id: accounts.id, name: accounts.name })

    const [checking, savings, platinum, travel] = insertedAccounts

    await db.insert(cards).values([
      {
        accountId: checking.id,
        holder: 'Alex Morgan',
        mask: '4821',
        brand: 'visa',
        expiry: '08/28',
        color: 'emerald',
      },
      {
        accountId: platinum.id,
        holder: 'Alex Morgan',
        mask: '1177',
        brand: 'mastercard',
        expiry: '11/27',
        color: 'slate',
        limit: '10000.00',
      },
      {
        accountId: travel.id,
        holder: 'Alex Morgan',
        mask: '5544',
        brand: 'visa',
        expiry: '04/29',
        color: 'amber',
        limit: '10000.00',
      },
    ])

    const txnRows: {
      accountId: number
      name: string
      merchant: string | null
      category:
        | 'income'
        | 'groceries'
        | 'dining'
        | 'transport'
        | 'utilities'
        | 'shopping'
        | 'entertainment'
        | 'health'
        | 'transfer'
        | 'fees'
        | 'other'
      amount: string
      date: Date
      pending: boolean
    }[] = []

    const merchantData: {
      name: string
      merchant: string
      category:
        | 'groceries'
        | 'dining'
        | 'transport'
        | 'utilities'
        | 'shopping'
        | 'entertainment'
        | 'health'
        | 'fees'
        | 'other'
      min: number
      max: number
    }[] = [
      { name: 'Whole Foods Market', merchant: 'Whole Foods', category: 'groceries', min: 28, max: 142 },
      { name: 'Trader Joes', merchant: 'Trader Joes', category: 'groceries', min: 22, max: 96 },
      { name: 'Starbucks', merchant: 'Starbucks', category: 'dining', min: 6, max: 18 },
      { name: 'Blue Bottle Coffee', merchant: 'Blue Bottle', category: 'dining', min: 8, max: 22 },
      { name: 'Chipotle', merchant: 'Chipotle', category: 'dining', min: 12, max: 34 },
      { name: 'Uber', merchant: 'Uber', category: 'transport', min: 9, max: 48 },
      { name: 'Lyft', merchant: 'Lyft', category: 'transport', min: 11, max: 42 },
      { name: 'Shell Gas', merchant: 'Shell', category: 'transport', min: 35, max: 72 },
      { name: 'PG&E Electric', merchant: 'PG&E', category: 'utilities', min: 80, max: 165 },
      { name: 'Comcast Internet', merchant: 'Comcast', category: 'utilities', min: 70, max: 90 },
      { name: 'Amazon', merchant: 'Amazon', category: 'shopping', min: 14, max: 240 },
      { name: 'Apple Store', merchant: 'Apple', category: 'shopping', min: 29, max: 1299 },
      { name: 'Netflix', merchant: 'Netflix', category: 'entertainment', min: 15, max: 23 },
      { name: 'Spotify', merchant: 'Spotify', category: 'entertainment', min: 10, max: 16 },
      { name: 'AMC Theatres', merchant: 'AMC', category: 'entertainment', min: 18, max: 64 },
      { name: 'CVS Pharmacy', merchant: 'CVS', category: 'health', min: 12, max: 89 },
      { name: 'ClassPass', merchant: 'ClassPass', category: 'health', min: 19, max: 49 },
      { name: 'Monthly Service Fee', merchant: 'YourBank', category: 'fees', min: 5, max: 15 },
    ]

    const accountChoices = [checking.id, platinum.id, travel.id]

    for (let dayOffset = 0; dayOffset < 95; dayOffset++) {
      const date = new Date(now)
      date.setDate(date.getDate() - dayOffset)
      date.setHours(10 + (dayOffset % 8), (dayOffset * 7) % 60, 0, 0)

      const txnsToday = Math.random() < 0.15 ? 0 : Math.random() < 0.7 ? 1 : Math.random() < 0.85 ? 2 : 3

      for (let t = 0; t < txnsToday; t++) {
        const merchant =
          merchantData[Math.floor(Math.random() * merchantData.length)]
        const amount = -(
          merchant.min + Math.random() * (merchant.max - merchant.min)
        ).toFixed(2)
        const accountId =
          accountChoices[Math.floor(Math.random() * accountChoices.length)]
        txnRows.push({
          accountId,
          name: merchant.name,
          merchant: merchant.merchant,
          category: merchant.category,
          amount,
          date: new Date(date),
          pending: dayOffset === 0 && Math.random() < 0.3,
        })
      }

      if (dayOffset % 14 === 0) {
        txnRows.push({
          accountId: checking.id,
          name: 'Payroll Deposit',
          merchant: 'Acme Corp Payroll',
          category: 'income',
          amount: '3250.00',
          date: new Date(date),
          pending: false,
        })
      }

      if (dayOffset === 1) {
        txnRows.push({
          accountId: savings.id,
          name: 'Interest Payment',
          merchant: 'YourBank',
          category: 'income',
          amount: '84.12',
          date: new Date(date),
          pending: false,
        })
      }
    }

    const batchSize = 200
    for (let i = 0; i < txnRows.length; i += batchSize) {
      await db.insert(transactions).values(txnRows.slice(i, i + batchSize))
    }

    await db.insert(payees).values([
      {
        name: 'Jordan Lee',
        handle: '@jordanlee',
        bank: 'YourBank',
        lastUsed: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 3),
      },
      {
        name: 'Sam Rivera',
        handle: '@samrivera',
        bank: 'Chase',
        lastUsed: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 9),
      },
      {
        name: 'Priya Patel',
        handle: '@priyap',
        bank: 'Wells Fargo',
        lastUsed: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 18),
      },
      {
        name: 'Marcus Chen',
        handle: '@mchen',
        bank: 'YourBank',
        lastUsed: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 27),
      },
      {
        name: 'Greenfield Apartments',
        handle: 'rent@greenfield.co',
        bank: 'Bank of America',
        lastUsed: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 12),
      },
    ])

    return { seeded: true, accounts: insertedAccounts.length, transactions: txnRows.length }
  },
)
