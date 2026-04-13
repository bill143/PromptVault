'use client'
import { useState, useEffect } from 'react'
import { useUser } from '@clerk/nextjs'
import { Sidebar } from '@/components/layout/Sidebar'
import { TopBar } from '@/components/layout/TopBar'
import { AssetCard } from '@/components/assets/AssetCard'
import { AssetModal } from '@/components/assets/AssetModal'
import { Button } from '@/components/ui/Button'
import Link from 'next/link'
import type { Asset } from '@/types'

export default function SavedPage() {
  const { user, isLoaded } = useUser()
  const [savedAssets, setSavedAssets] = useState<Asset[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null)

  const userTier = (user?.unsafeMetadata?.subscription_tier as number) || 1
  const userIndustries = (user?.unsafeMetadata?.industries as string[]) || []

  useEffect(() => {
    if (!isLoaded) return
    loadSaved()
  }, [isLoaded])

  async function loadSaved() {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/saves')
      if (!res.ok) throw new Error('Failed to load saved assets')
      const data = await res.json()
      setSavedAssets(data.data || [])
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleUnsave(id: string) {
    try {
      await fetch('/api/saves', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assetId: id }),
      })
      setSavedAssets(prev => prev.filter(a => a.id !== id))
    } catch {
      // silent fail — optimistic UI already removed it
    }
  }

  const SkeletonCard = () => (
    <div className="bg-[#16162a] border border-[#2a2848] rounded-xl p-5 animate-pulse">
      <div className="h-4 bg-[#2a2848] rounded w-2/3 mb-3" />
      <div className="flex gap-2 mb-3">
        <div className="h-5 bg-[#2a2848] rounded-md w-20" />
        <div className="h-5 bg-[#2a2848] rounded-md w-24" />
      </div>
      <div className="space-y-2 mb-4">
        <div className="h-3 bg-[#2a2848] rounded w-full" />
        <div className="h-3 bg-[#2a2848] rounded w-4/5" />
      </div>
    </div>
  )

  return (
    <div className="flex h-screen bg-[#0a0a0f]">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar />
        <main className="flex-1 overflow-y-auto p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="font-display text-2xl font-bold mb-1">Saved Assets</h1>
              <p className="text-sm text-[#9d9bc4]">
                {loading ? 'Loading…' : `${savedAssets.length} asset${savedAssets.length !== 1 ? 's' : ''} in your collection`}
              </p>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-6 text-center mb-6">
              <div className="text-red-400 text-sm mb-3">{error}</div>
              <Button size="sm" variant="danger" onClick={loadSaved}>Retry</Button>
            </div>
          )}

          {/* Loading */}
          {loading && (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          )}

          {/* Empty */}
          {!loading && !error && savedAssets.length === 0 && (
            <div className="text-center py-24">
              <div className="text-6xl mb-5 opacity-30">★</div>
              <div className="font-display text-xl font-bold text-[#9d9bc4] mb-3">No saved assets yet</div>
              <p className="text-sm text-[#5a5880] mb-6">Browse the library and click ★ on assets you want to keep.</p>
              <Link href="/library" className="inline-flex px-6 py-2.5 bg-gradient-to-r from-[#7c6aff] to-[#6d5bfc] text-white rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity">
                Browse Library →
              </Link>
            </div>
          )}

          {/* Grid */}
          {!loading && !error && savedAssets.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {savedAssets.map(asset => (
                <AssetCard key={asset.id} asset={asset}
                  isSaved={true}
                  onSave={handleUnsave}
                  onClick={() => setSelectedAsset(asset)}
                  userTier={userTier}
                />
              ))}
            </div>
          )}
        </main>
      </div>
      {selectedAsset && (
        <AssetModal asset={selectedAsset} onClose={() => setSelectedAsset(null)}
          userTier={userTier} userIndustries={userIndustries} />
      )}
    </div>
  )
}
