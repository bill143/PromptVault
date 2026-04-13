'use client'
import { useState } from 'react'
import { TypeBadge, RarityBadge, TierBadge } from '@/components/ui/Badge'
import { RARITY_BORDER } from '@/lib/utils'
import type { Asset } from '@/types'

interface AssetCardProps {
  asset: Asset
  isSaved?: boolean
  onSave?: (id: string, saved: boolean) => void
  onClick?: () => void
  userTier?: number
}

export function AssetCard({ asset, isSaved = false, onSave, onClick, userTier = 1 }: AssetCardProps) {
  const [saved, setSaved] = useState(isSaved)
  const [saving, setSaving] = useState(false)
  const locked = asset.tier > userTier

  async function handleSave(e: React.MouseEvent) {
    e.stopPropagation()
    if (locked || saving) return

    // Optimistic update
    const nextSaved = !saved
    setSaved(nextSaved)
    setSaving(true)

    try {
      const res = await fetch('/api/saves', {
        method: nextSaved ? 'POST' : 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assetId: asset.id }),
      })
      if (!res.ok) {
        // Revert on failure
        setSaved(!nextSaved)
      } else {
        onSave?.(asset.id, nextSaved)
      }
    } catch {
      // Revert on network error
      setSaved(!nextSaved)
    } finally {
      setSaving(false)
    }
  }

  return (
    <article
      onClick={locked ? undefined : onClick}
      className={`relative bg-[#16162a] border border-[#2a2848] border-t-2 rounded-xl overflow-hidden transition-all duration-200 ${RARITY_BORDER[asset.rarity]} ${locked ? 'opacity-60 cursor-default' : 'cursor-pointer hover:border-[#3d3b6e] hover:bg-[#1e1e34] hover:-translate-y-0.5'}`}
    >
      {locked && (
        <div className="absolute inset-0 bg-[#0a0a0f]/60 backdrop-blur-[1px] z-10 flex items-center justify-center rounded-xl">
          <div className="text-center">
            <div className="text-2xl mb-2">🔒</div>
            <p className="text-xs text-[#9d9bc4] font-medium">Upgrade to Tier {asset.tier}</p>
          </div>
        </div>
      )}

      <div className="p-5">
        {/* Top row */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <h3 className="text-sm font-semibold text-[#f0eeff] leading-snug line-clamp-2 flex-1">
            {asset.title}
          </h3>
          <button
            onClick={handleSave}
            disabled={saving || locked}
            className={`flex-shrink-0 text-lg transition-all ${saving ? 'opacity-50' : ''} ${saved ? 'text-amber-400 scale-110' : 'text-[#3d3b6e] hover:text-amber-400'}`}
            aria-label={saved ? 'Unsave asset' : 'Save asset'}
            title={locked ? `Upgrade to Tier ${asset.tier} to save` : saved ? 'Remove from saved' : 'Save to collection'}
          >
            ★
          </button>
        </div>

        {/* Meta row */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          <span className="px-2 py-0.5 rounded-md text-xs font-semibold bg-[#7c6aff]/15 text-[#7c6aff] border border-[#7c6aff]/20">
            {asset.platform}
          </span>
          <TypeBadge type={asset.type} />
          <RarityBadge rarity={asset.rarity} />
        </div>

        {/* Preview */}
        <p className="text-xs text-[#9d9bc4] leading-relaxed line-clamp-3 mb-4 font-mono">
          {asset.preview}
        </p>

        {/* Footer */}
        <div className="flex items-center justify-between">
          <TierBadge tier={asset.tier} />
          <div className="flex items-center gap-3 text-xs text-[#5a5880]" suppressHydrationWarning>
            {asset.vscode_installable && (
              <span className="text-[#06d6a0] font-semibold">VS Code ↗</span>
            )}
            <span suppressHydrationWarning>{(asset.chars || 0).toLocaleString()} chars</span>
            <span suppressHydrationWarning>♥ {asset.likes ?? 0}</span>
          </div>
        </div>
      </div>
    </article>
  )
}
