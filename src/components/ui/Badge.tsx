import { cn } from '@/lib/utils'
import { ASSET_TYPE_COLORS, RARITY_COLORS, TIER_COLORS, TIER_NAMES } from '@/lib/utils'
import type { AssetType, Rarity, SubscriptionTier } from '@/types'

interface BadgeProps {
  children: React.ReactNode
  className?: string
}

export function Badge({ children, className }: BadgeProps) {
  return (
    <span className={cn('inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold border', className)}>
      {children}
    </span>
  )
}

export function TypeBadge({ type }: { type: AssetType }) {
  return <Badge className={cn(ASSET_TYPE_COLORS[type])}>{type}</Badge>
}

export function RarityBadge({ rarity }: { rarity: Rarity }) {
  return (
    <span className={cn('text-xs font-bold uppercase tracking-wide', RARITY_COLORS[rarity])}>
      {rarity}
    </span>
  )
}

export function TierBadge({ tier }: { tier: SubscriptionTier }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className={cn('w-1.5 h-1.5 rounded-full', {
        'bg-blue-400': tier === 1,
        'bg-violet-400': tier === 2,
        'bg-amber-400': tier === 3,
      })} />
      <span className={cn('text-xs', TIER_COLORS[tier])}>Tier {tier}</span>
    </div>
  )
}

export function PlanBadge({ tier }: { tier: SubscriptionTier }) {
  const styles: Record<SubscriptionTier, string> = {
    1: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    2: 'bg-violet-500/10 text-violet-400 border-violet-500/20',
    3: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  }
  return <Badge className={styles[tier]}>{TIER_NAMES[tier]}</Badge>
}
