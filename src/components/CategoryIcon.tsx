import type { LucideIcon } from 'lucide-react'
import {
  ShoppingBag,
  UtensilsCrossed,
  Car,
  Zap,
  Film,
  HeartPulse,
  ArrowLeftRight,
  Receipt,
  TrendingUp,
  Tag,
} from 'lucide-react'

export const categoryMeta: Record<
  string,
  { label: string; icon: LucideIcon; tint: string }
> = {
  income: { label: 'Income', icon: TrendingUp, tint: 'bg-brand-100 text-brand-700' },
  groceries: { label: 'Groceries', icon: ShoppingBag, tint: 'bg-emerald-100 text-emerald-700' },
  dining: { label: 'Dining', icon: UtensilsCrossed, tint: 'bg-amber-100 text-amber-700' },
  transport: { label: 'Transport', icon: Car, tint: 'bg-blue-100 text-blue-700' },
  utilities: { label: 'Utilities', icon: Zap, tint: 'bg-violet-100 text-violet-700' },
  shopping: { label: 'Shopping', icon: Tag, tint: 'bg-pink-100 text-pink-700' },
  entertainment: { label: 'Entertainment', icon: Film, tint: 'bg-indigo-100 text-indigo-700' },
  health: { label: 'Health', icon: HeartPulse, tint: 'bg-rose-100 text-rose-700' },
  transfer: { label: 'Transfer', icon: ArrowLeftRight, tint: 'bg-ink-100 text-ink-700' },
  fees: { label: 'Fees', icon: Receipt, tint: 'bg-red-100 text-red-700' },
  other: { label: 'Other', icon: Tag, tint: 'bg-ink-100 text-ink-700' },
}

export function CategoryIcon({
  category,
  size = 'md',
}: {
  category: string
  size?: 'sm' | 'md'
}) {
  const meta = categoryMeta[category] ?? categoryMeta.other
  const Icon = meta.icon
  const sizing =
    size === 'sm'
      ? 'h-8 w-8'
      : 'h-10 w-10'
  return (
    <div
      className={`flex ${sizing} items-center justify-center rounded-full ${meta.tint}`}
    >
      <Icon className={size === 'sm' ? 'h-4 w-4' : 'h-5 w-5'} />
    </div>
  )
}
