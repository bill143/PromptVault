'use client'
import { useState, useEffect, useCallback, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { useUser } from '@clerk/nextjs'
import { Sidebar } from '@/components/layout/Sidebar'
import { TopBar } from '@/components/layout/TopBar'
import { AssetCard } from '@/components/assets/AssetCard'
import { AssetModal } from '@/components/assets/AssetModal'
import { Button } from '@/components/ui/Button'
import { ASSET_TYPES, INDUSTRIES } from '@/lib/utils'
import type { Asset } from '@/types'

function SkeletonCard() {
  return (
    <div className="bg-[#16162a] border border-[#2a2848] rounded-xl p-5 animate-pulse">
      <div className="flex justify-between mb-3">
        <div className="h-4 bg-[#2a2848] rounded w-2/3" />
        <div className="h-4 w-4 bg-[#2a2848] rounded" />
      </div>
      <div className="flex gap-2 mb-3">
        <div className="h-5 bg-[#2a2848] rounded-md w-20" />
        <div className="h-5 bg-[#2a2848] rounded-md w-24" />
      </div>
      <div className="space-y-2 mb-4">
        <div className="h-3 bg-[#2a2848] rounded w-full" />
        <div className="h-3 bg-[#2a2848] rounded w-4/5" />
        <div className="h-3 bg-[#2a2848] rounded w-3/5" />
      </div>
      <div className="flex justify-between">
        <div className="h-3 bg-[#2a2848] rounded w-16" />
        <div className="h-3 bg-[#2a2848] rounded w-20" />
      </div>
    </div>
  )
}

function LibraryContent() {
  const { user, isLoaded } = useUser()
  const searchParams = useSearchParams()
  const router = useRouter()

  const [assets, setAssets] = useState<Asset[]>([])
  const [total, setTotal] = useState(0)
  const [catalogTotal, setCatalogTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null)
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set())
  const [showAiPanel, setShowAiPanel] = useState(false)
  const [aiQuery, setAiQuery] = useState('')
  const [aiResult, setAiResult] = useState('')
  const [aiLoading, setAiLoading] = useState(false)
  const [activeType, setActiveType] = useState(searchParams?.get('type') || 'all')
  const [sort, setSort] = useState('newest')

  const userTier = (user?.unsafeMetadata?.subscription_tier as number) || 1
  const userIndustries = (user?.unsafeMetadata?.industries as string[]) || []
  const q = searchParams?.get('q') || ''

  // Load saved asset IDs from DB on mount
  useEffect(() => {
    if (!isLoaded) return
    fetch('/api/saves')
      .then(r => r.json())
      .then(data => {
        if (data.data) {
          setSavedIds(new Set(data.data.map((a: Asset) => a.id)))
        }
      })
      .catch(() => {}) // Non-critical — silent fail
  }, [isLoaded])

  // Load assets from DB
  const loadAssets = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const params = new URLSearchParams()
      if (q) params.set('q', q)
      if (activeType !== 'all') params.set('type', activeType)
      if (sort !== 'newest') params.set('sort', sort)
      params.set('limit', '48')

      const res = await fetch(`/api/assets?${params}`)
      if (!res.ok) throw new Error(`Failed to load assets (${res.status})`)
      const data = await res.json()
      setAssets(data.data || [])
      setTotal(data.meta?.total || 0)
      if (typeof data.meta?.catalogTotal === 'number') {
        setCatalogTotal(data.meta.catalogTotal)
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load assets. Please try again.')
      setAssets([])
    } finally {
      setLoading(false)
    }
  }, [q, activeType, sort])

  useEffect(() => { loadAssets() }, [loadAssets])
  useEffect(() => { if (searchParams?.get('ai')) setShowAiPanel(true) }, [searchParams])
  useEffect(() => {
    const t = searchParams?.get('type')
    if (t) setActiveType(t)
  }, [searchParams])

  // Called by AssetCard after successful API call
  function handleSaveCallback(id: string, isSaved: boolean) {
    setSavedIds(prev => {
      const next = new Set(prev)
      isSaved ? next.add(id) : next.delete(id)
      return next
    })
  }

  async function runAiSearch() {
    if (!aiQuery.trim()) return
    setAiLoading(true)
    setAiResult('')
    try {
      const res = await fetch('/api/ai-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'search', query: aiQuery, industries: userIndustries, tier: userTier }),
      })
      if (!res.ok) throw new Error('AI search failed')
      const data = await res.json()
      setAiResult(data.result || 'No results found.')
    } catch {
      setAiResult('AI search temporarily unavailable. Please try again.')
    } finally {
      setAiLoading(false)
    }
  }

  const industryLabel = INDUSTRIES.find(i => userIndustries.includes(i.id))
  const industryDisplay = industryLabel ? `${industryLabel.icon} ${industryLabel.label.split('&')[0].trim()}` : ''

  return (
    <div className="flex h-screen bg-[#0a0a0f]">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar industryLabel={industryDisplay} />
        <main className="flex-1 overflow-y-auto p-6">

          {/* Stats bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
            {[
              { label: 'Total Assets', value: catalogTotal || (loading ? '…' : total), color: 'text-[#7c6aff]', sub: 'In library' },
              { label: 'Your Access', value: loading ? '…' : ['—','Starter','Pro','Elite'][userTier] ?? 'Starter', color: 'text-[#06d6a0]', sub: userTier === 3 ? 'Full access' : 'Upgrade for more' },
              { label: 'Showing', value: loading ? '…' : assets.length, color: 'text-[#f59e0b]', sub: 'This page' },
              { label: 'Saved', value: savedIds.size, color: 'text-[#9d9bc4]', sub: 'Your collection' },
            ].map(s => (
              <div key={s.label} className="bg-[#16162a] border border-[#2a2848] rounded-xl p-4" suppressHydrationWarning>
                <div className="text-xs text-[#5a5880] mb-1">{s.label}</div>
                <div className={`font-display text-2xl font-black ${s.color}`} suppressHydrationWarning>{s.value}</div>
                <div className="text-xs text-[#5a5880] mt-0.5">{s.sub}</div>
              </div>
            ))}
          </div>

          {/* AI Search Panel */}
          {showAiPanel && (
            <div className="bg-[#16162a] border border-[#3d3b6e] rounded-xl p-5 mb-6">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#7c6aff] mb-3">
                ✦ God-Tier AI Search
                <span className="ml-auto text-[#5a5880] font-normal text-xs">
                  {userTier === 3 ? 'Claude Opus' : userTier === 2 ? 'Claude Sonnet' : 'Claude Haiku'} · {industryDisplay || 'All industries'}
                </span>
              </div>
              <textarea
                value={aiQuery}
                onChange={e => setAiQuery(e.target.value)}
                placeholder="Describe what you need in plain English — e.g. 'I need an agent that can autonomously search the web and compile research reports, adapted for federal construction project management...'"
                className="w-full bg-[#1a1a26] border border-[#2a2848] rounded-lg p-3.5 text-sm text-[#f0eeff] placeholder:text-[#5a5880] outline-none focus:border-[#7c6aff] resize-none min-h-[80px] font-sans mb-3"
                onKeyDown={e => e.key === 'Enter' && e.metaKey && runAiSearch()}
              />
              <div className="flex items-center gap-3">
                <Button onClick={runAiSearch} loading={aiLoading} size="sm">Find Best Matches →</Button>
                <span className="text-xs text-[#5a5880]">⌘↵ to search</span>
                <Button variant="ghost" size="sm" className="ml-auto" onClick={() => { setShowAiPanel(false); setAiResult('') }}>✕ Close</Button>
              </div>
              {aiLoading && (
                <div className="flex items-center gap-2 mt-4 text-sm text-[#9d9bc4]">
                  <div className="flex gap-1">
                    {[0,1,2].map(i => (
                      <div key={i} className="w-1.5 h-1.5 bg-[#7c6aff] rounded-full animate-pulse"
                        style={{ animationDelay: `${i * 0.2}s` }} />
                    ))}
                  </div>
                  Analyzing {total} assets with Claude…
                </div>
              )}
              {aiResult && (
                <div className="mt-4 bg-[#0a0a0f] border border-[#2a2848] rounded-xl p-5">
                  <div className="text-xs font-bold text-[#7c6aff] mb-3">✦ AI Recommendations</div>
                  <div className="text-sm text-[#9d9bc4] leading-relaxed whitespace-pre-wrap">{aiResult}</div>
                </div>
              )}
            </div>
          )}

          {/* Type filters */}
          <div className="flex items-center gap-2 flex-wrap mb-4">
            <button onClick={() => setActiveType('all')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-all ${activeType === 'all' ? 'bg-[#7c6aff]/15 border-[#7c6aff] text-[#7c6aff]' : 'border-[#2a2848] text-[#9d9bc4] hover:border-[#3d3b6e] hover:text-[#f0eeff]'}`}>
              All Types
            </button>
            {ASSET_TYPES.map(type => (
              <button key={type} onClick={() => setActiveType(type)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-all ${activeType === type ? 'bg-[#7c6aff]/15 border-[#7c6aff] text-[#7c6aff]' : 'border-[#2a2848] text-[#9d9bc4] hover:border-[#3d3b6e] hover:text-[#f0eeff]'}`}>
                {type}
              </button>
            ))}
            <select value={sort} onChange={e => setSort(e.target.value)}
              className="ml-auto bg-[#1a1a26] border border-[#2a2848] rounded-lg px-3 py-1.5 text-xs text-[#9d9bc4] outline-none focus:border-[#7c6aff] cursor-pointer">
              <option value="newest">Newest First</option>
              <option value="popular">Most Saved</option>
              <option value="likes">Most Liked</option>
              <option value="az">A → Z</option>
            </select>
          </div>

          {/* Header row */}
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-bold">
              {activeType === 'all' ? 'All Assets' : activeType}
              {!loading && <span className="ml-2 text-sm text-[#5a5880] font-normal">({assets.length})</span>}
            </h2>
            {!showAiPanel && (
              <Button variant="ghost" size="sm" onClick={() => setShowAiPanel(true)}
                className="text-[#7c6aff] border-[#7c6aff]/30 bg-[#7c6aff]/08">
                ✦ AI Search
              </Button>
            )}
          </div>

          {/* Error state */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-6 text-center mb-6">
              <div className="text-red-400 text-sm font-medium mb-2">Failed to load assets</div>
              <div className="text-red-400/70 text-xs mb-4">{error}</div>
              <Button size="sm" onClick={loadAssets}>Try Again</Button>
            </div>
          )}

          {/* Loading skeletons */}
          {loading && (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {Array.from({ length: 12 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          )}

          {/* Empty state */}
          {!loading && !error && assets.length === 0 && (
            <div className="text-center py-20">
              <div className="text-5xl mb-4 opacity-30">🔍</div>
              <div className="text-base font-semibold text-[#9d9bc4] mb-2">No assets found</div>
              <div className="text-sm text-[#5a5880] mb-6">
                {q ? `No results for "${q}"` : 'Try a different filter or browse all types'}
              </div>
              <Button size="sm" variant="ghost" onClick={() => {
                setActiveType('all')
                router.push('/library')
              }}>
                Clear filters
              </Button>
            </div>
          )}

          {/* Asset grid */}
          {!loading && !error && assets.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {assets.map(asset => (
                <AssetCard
                  key={asset.id}
                  asset={asset}
                  isSaved={savedIds.has(asset.id)}
                  onSave={handleSaveCallback}
                  onClick={() => setSelectedAsset(asset)}
                  userTier={userTier}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      {selectedAsset && (
        <AssetModal
          asset={selectedAsset}
          onClose={() => setSelectedAsset(null)}
          userTier={userTier}
          userIndustries={userIndustries}
          isSaved={savedIds.has(selectedAsset.id)}
          onSave={handleSaveCallback}
        />
      )}
    </div>
  )
}

export default function LibraryPage() {
  return (
    <Suspense fallback={
      <div className="flex h-screen bg-[#0a0a0f] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#7c6aff] to-[#06d6a0] animate-pulse" />
          <div className="text-sm text-[#5a5880]">Loading library…</div>
        </div>
      </div>
    }>
      <LibraryContent />
    </Suspense>
  )
}
