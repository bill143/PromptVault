'use client'
import { useState, useEffect, useRef } from 'react'
import { TypeBadge, RarityBadge, TierBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { getVSCodeInstallUrl } from '@/lib/utils'
import type { Asset } from '@/types'

interface AssetModalProps {
  asset: Asset | null
  onClose: () => void
  userTier?: number
  userIndustries?: string[]
  isSaved?: boolean
  onSave?: (id: string, saved: boolean) => void
}

export function AssetModal({ asset, onClose, userTier = 1, userIndustries = [], isSaved = false, onSave }: AssetModalProps) {
  const [tab, setTab] = useState<'content' | 'ai' | 'install'>('content')
  const [aiQuestion, setAiQuestion] = useState('')
  const [aiResponse, setAiResponse] = useState('')
  const [aiLoading, setAiLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const [saved, setSaved] = useState(isSaved)
  const [saving, setSaving] = useState(false)
  const overlayRef = useRef<HTMLDivElement>(null)

  useEffect(() => { setSaved(isSaved) }, [isSaved])

  // Reset to Content tab only when navigating to a different asset.
  // Do NOT depend on `asset` (object identity) or `onClose` (inline arrow):
  // the parent re-renders frequently (Clerk useUser, Next useSearchParams)
  // and unstable refs would re-fire this effect every render and trap
  // the user on the Content tab. See NOTES.md → "Modal tab reset bug".
  useEffect(() => {
    if (!asset) return
    setTab('content')
    setAiQuestion('')
    setAiResponse('')

    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKey)
      document.body.style.overflow = ''
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentional; see comment above
  }, [asset?.id])

  if (!asset) return null

  async function handleSave() {
    if (saving || !asset) return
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
        setSaved(!nextSaved)
      } else {
        onSave?.(asset.id, nextSaved)
      }
    } catch {
      setSaved(!nextSaved)
    } finally {
      setSaving(false)
    }
  }

  async function handleAiAnalysis() {
    if (!aiQuestion.trim() || !asset) return
    setAiLoading(true)
    setAiResponse('')
    try {
      const res = await fetch('/api/ai-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'analyze', asset, question: aiQuestion, industries: userIndustries, tier: userTier }),
      })
      if (!res.ok) throw new Error('AI analysis failed')
      const data = await res.json()
      setAiResponse(data.result || 'No response generated.')
    } catch {
      setAiResponse('AI analysis unavailable. Please try again.')
    } finally {
      setAiLoading(false)
    }
  }

  function handleCopy() {
    if (!asset) return
    navigator.clipboard.writeText(asset.content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const vsCodeUrl = getVSCodeInstallUrl(asset.type, `https://raw.githubusercontent.com/promptvault/assets/main/${asset.id}.md`)

  return (
    <div
      ref={overlayRef}
      onClick={(e) => e.target === overlayRef.current && onClose()}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
    >
      <div className="bg-[#16162a] border border-[#3d3b6e] rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col animate-slide-up">

        {/* Header */}
        <div className="p-6 pb-0">
          <div className="flex items-start justify-between gap-4 mb-3">
            <h2 className="font-display text-xl font-bold text-[#f0eeff] leading-tight flex-1">
              {asset.title}
            </h2>
            <div className="flex items-center gap-2 flex-shrink-0">
              {/* Save button in modal */}
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                title={saved ? 'Remove from saved' : 'Save to collection'}
                className={`px-3 py-1.5 rounded-lg text-sm border transition-all ${
                  saved
                    ? 'bg-amber-400/10 border-amber-400/40 text-amber-400'
                    : 'bg-[#1a1a26] border-[#2a2848] text-[#9d9bc4] hover:border-amber-400/40 hover:text-amber-400'
                } ${saving ? 'opacity-50' : ''}`}
              >
                {saved ? '★ Saved' : '☆ Save'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="bg-[#1a1a26] border border-[#2a2848] text-[#9d9bc4] rounded-lg px-3 py-1.5 text-sm hover:border-[#3d3b6e] transition-colors"
              >
                ✕
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mb-4">
            <span className="px-2 py-0.5 rounded-md text-xs font-semibold bg-[#7c6aff]/15 text-[#7c6aff] border border-[#7c6aff]/20">
              {asset.platform}
            </span>
            <TypeBadge type={asset.type} />
            <RarityBadge rarity={asset.rarity} />
            <TierBadge tier={asset.tier} />
            {(asset.tags || []).map(tag => (
              <span key={tag} className="px-2 py-0.5 rounded-md text-xs bg-[#1a1a26] text-[#5a5880] border border-[#2a2848]">
                {tag}
              </span>
            ))}
          </div>

          {/* Tabs */}
          <div className="flex gap-1 border-b border-[#2a2848] -mx-6 px-6">
            {(['content', 'ai', 'install'] as const).map(t => (
              <button key={t} type="button" onClick={() => setTab(t)}
                className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors capitalize ${
                  tab === t ? 'border-[#7c6aff] text-[#7c6aff]' : 'border-transparent text-[#9d9bc4] hover:text-[#f0eeff]'
                }`}>
                {t === 'ai' ? '✦ AI Analysis' : t === 'install' ? '⚡ Install' : '📄 Content'}
              </button>
            ))}
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">

          {tab === 'content' && (
            <div>
              <div className="flex justify-end mb-3">
                <Button size="sm" variant="ghost" onClick={handleCopy}>
                  {copied ? '✓ Copied!' : '⎘ Copy'}
                </Button>
              </div>
              <pre className="bg-[#0a0a0f] border border-[#2a2848] rounded-xl p-5 text-xs text-[#9d9bc4] leading-relaxed overflow-x-auto whitespace-pre-wrap font-mono max-h-80">
                {asset.content}
              </pre>
              <div className="mt-4 flex gap-4 text-xs text-[#5a5880]">
                <span>{(asset.chars || 0).toLocaleString()} characters</span>
                <span>♥ {asset.likes ?? 0} likes</span>
                <span>★ {asset.saves ?? 0} saves</span>
                {asset.source_repo && <span>From: {asset.source_repo}</span>}
              </div>
            </div>
          )}

          {tab === 'ai' && (
            <div>
              <div className="bg-[#12121a] border border-[#2a2848] rounded-xl p-5 mb-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#7c6aff] mb-3">
                  ✦ Ask AI about this asset
                  <span className="ml-auto text-xs text-[#5a5880] font-normal">
                    {userTier === 3 ? 'Claude Opus' : userTier === 2 ? 'Claude Sonnet' : 'Claude Haiku'}
                  </span>
                </div>
                <textarea
                  value={aiQuestion}
                  onChange={e => setAiQuestion(e.target.value)}
                  placeholder={`e.g. How can I adapt this ${asset.type.toLowerCase()} for my use case? What makes it effective?`}
                  className="w-full bg-[#1a1a26] border border-[#2a2848] rounded-lg p-3 text-sm text-[#f0eeff] placeholder:text-[#5a5880] outline-none focus:border-[#7c6aff] resize-none min-h-[90px] font-sans"
                  onKeyDown={e => e.key === 'Enter' && e.metaKey && handleAiAnalysis()}
                />
                <div className="flex items-center justify-between mt-3">
                  <span className="text-xs text-[#5a5880]">⌘↵ to analyze</span>
                  <Button size="sm" onClick={handleAiAnalysis} loading={aiLoading}>Analyze →</Button>
                </div>
              </div>

              {aiLoading && (
                <div className="flex items-center gap-2 text-sm text-[#9d9bc4]">
                  <div className="flex gap-1">
                    {[0,1,2].map(i => (
                      <div key={i} className="w-1.5 h-1.5 bg-[#7c6aff] rounded-full animate-pulse"
                        style={{ animationDelay: `${i * 0.2}s` }} />
                    ))}
                  </div>
                  Analyzing with Claude…
                </div>
              )}

              {aiResponse && (
                <div className="bg-[#0a0a0f] border border-[#2a2848] rounded-xl p-5 text-sm text-[#9d9bc4] leading-relaxed whitespace-pre-wrap">
                  {aiResponse}
                </div>
              )}

              {!aiResponse && !aiLoading && (
                <div className="text-center py-8 text-[#5a5880]">
                  <div className="text-3xl mb-3 opacity-50">✦</div>
                  <p className="text-sm">Ask anything about this asset — how to use it, adapt it, or understand it in your industry context.</p>
                </div>
              )}
            </div>
          )}

          {tab === 'install' && (
            <div className="space-y-4">
              <div className="bg-[#12121a] border border-[#2a2848] rounded-xl p-5">
                <h3 className="font-display text-base font-bold mb-1">Copy & Paste</h3>
                <p className="text-xs text-[#9d9bc4] mb-3">Copy the content and paste it directly into your AI tool's system prompt.</p>
                <Button onClick={handleCopy} variant="ghost" size="sm">
                  {copied ? '✓ Copied to clipboard' : '⎘ Copy content'}
                </Button>
              </div>

              {asset.vscode_installable && vsCodeUrl && (
                <div className="bg-[#12121a] border border-[#06d6a0]/20 rounded-xl p-5">
                  <h3 className="font-display text-base font-bold mb-1 text-[#06d6a0]">⚡ One-Click VS Code Install</h3>
                  <p className="text-xs text-[#9d9bc4] mb-3">Install directly into VS Code or VS Code Insiders with one click.</p>
                  <div className="flex gap-2 flex-wrap">
                    <a href={vsCodeUrl}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-[#06d6a0]/10 border border-[#06d6a0]/30 text-[#06d6a0] rounded-lg text-sm font-medium hover:bg-[#06d6a0]/20 transition-colors">
                      Install in VS Code
                    </a>
                    <a href={vsCodeUrl.replace('vscode:', 'vscode-insiders:')}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-[#1a1a26] border border-[#2a2848] text-[#9d9bc4] rounded-lg text-sm font-medium hover:border-[#3d3b6e] transition-colors">
                      VS Code Insiders
                    </a>
                  </div>
                </div>
              )}

              <div className="bg-[#12121a] border border-[#2a2848] rounded-xl p-5">
                <h3 className="font-display text-base font-bold mb-1">Use via MCP</h3>
                <p className="text-xs text-[#9d9bc4] mb-3">Connect PromptVault MCP Server to Claude Desktop, Cursor, or Windsurf and access this asset programmatically.</p>
                <code className="text-xs text-[#9d9bc4] bg-[#0a0a0f] border border-[#2a2848] rounded-lg p-3 block">
                  {`npx @promptvault/mcp-server\n# then: get_asset("${asset.id}")`}
                </code>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
