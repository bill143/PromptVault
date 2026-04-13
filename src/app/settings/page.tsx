'use client'
import { useState } from 'react'
import { useUser } from '@clerk/nextjs'
import { Sidebar } from '@/components/layout/Sidebar'
import { TopBar } from '@/components/layout/TopBar'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { INDUSTRIES, cn } from '@/lib/utils'

const PLANS = [
  { tier: 1, name: 'Starter', price: 0, color: '#3b82f6', features: ['System Prompts only', 'Keyword search', '10 saves', 'Basic AI'] },
  { tier: 2, name: 'Pro', price: 19, color: '#7c6aff', features: ['Prompts + Agents + Tools', 'AI semantic search', 'Unlimited saves', 'Industry personalization', 'Upload assets'] },
  { tier: 3, name: 'Elite', price: 49, color: '#f59e0b', features: ['Everything in Pro', 'Workflows + Skills + Hooks', 'God-tier Claude Opus', 'VS Code deep-links', 'MCP Server access'] },
]

export default function SettingsPage() {
  const { user, isLoaded } = useUser()
  const [activeTab, setActiveTab] = useState<'profile' | 'subscription' | 'industries' | 'api'>('profile')
  const [selectedIndustries, setSelectedIndustries] = useState<string[]>(
    (user?.unsafeMetadata?.industries as string[]) || ['construction']
  )
  const [upgrading, setUpgrading] = useState<number | null>(null)
  const [saved, setSaved] = useState(false)

  const currentTier = (user?.unsafeMetadata?.subscription_tier as number) || 1

  function toggleIndustry(id: string) {
    setSelectedIndustries(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id])
  }

  async function handleUpgrade(tier: number) {
    setUpgrading(tier)
    try {
      const res = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tier }),
      })
      const data = await res.json()
      if (data.url) window.location.href = data.url
      else alert('Stripe not configured yet. Add your STRIPE_SECRET_KEY to .env.local')
    } catch { alert('Upgrade unavailable — configure Stripe first.') }
    finally { setUpgrading(null) }
  }

  async function handleSaveIndustries() {
    await user?.update({ unsafeMetadata: { ...user.unsafeMetadata, industries: selectedIndustries } })
    await fetch('/api/profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ industries: selectedIndustries }),
    })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const TABS = [
    { id: 'profile', label: 'Profile' },
    { id: 'subscription', label: 'Subscription' },
    { id: 'industries', label: 'Industries' },
    { id: 'api', label: 'API & MCP' },
  ] as const

  if (!isLoaded) return <div className="flex h-screen bg-[#0a0a0f]"><Sidebar /><div className="flex-1 flex items-center justify-center text-[#5a5880]">Loading…</div></div>

  return (
    <div className="flex h-screen bg-[#0a0a0f]">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar />
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-3xl">
            <h1 className="font-display text-2xl font-bold mb-6">Settings</h1>
            <div className="flex gap-1 border-b border-[#2a2848] mb-6">
              {TABS.map(tab => (
                <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${activeTab === tab.id ? 'border-[#7c6aff] text-[#7c6aff]' : 'border-transparent text-[#9d9bc4] hover:text-[#f0eeff]'}`}>
                  {tab.label}
                </button>
              ))}
            </div>

            {activeTab === 'profile' && (
              <div className="bg-[#16162a] border border-[#2a2848] rounded-xl p-6 space-y-4">
                <h2 className="font-display text-base font-bold">Account Information</h2>
                <div className="flex items-center gap-4 mb-4">
                  {user?.imageUrl
                    ? <img src={user.imageUrl} className="w-16 h-16 rounded-full" alt="" />
                    : <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#7c6aff] to-[#a855f7] flex items-center justify-center text-xl font-bold text-white">
                        {user?.fullName?.split(' ').map(w => w[0]).join('').slice(0, 2)}
                      </div>
                  }
                  <div>
                    <div className="text-sm font-semibold">{user?.fullName}</div>
                    <div className="text-xs text-[#5a5880]">{user?.emailAddresses[0]?.emailAddress}</div>
                    <div className="text-xs text-[#7c6aff] mt-0.5">{['Starter', 'Pro', 'Elite'][currentTier - 1]} Plan</div>
                  </div>
                </div>
                <p className="text-xs text-[#5a5880]">Profile details are managed through your Clerk account. Click your avatar top-right to update your name or photo.</p>
              </div>
            )}

            {activeTab === 'subscription' && (
              <div className="space-y-4">
                <div className={`bg-[${currentTier === 1 ? '#3b82f6' : currentTier === 2 ? '#7c6aff' : '#f59e0b'}]/10 border border-[#3d3b6e] rounded-xl p-4 mb-2`}>
                  <div className="text-sm font-semibold text-[#7c6aff]">Current Plan: {['Starter', 'Pro', 'Elite'][currentTier - 1]} {currentTier > 1 ? `— $${[0,19,49][currentTier - 1]}/mo` : '— Free'}</div>
                </div>
                {PLANS.map(plan => (
                  <div key={plan.tier} className={`bg-[#16162a] border rounded-xl p-5 ${plan.tier === currentTier ? 'border-[#7c6aff]' : 'border-[#2a2848]'}`}>
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="font-display text-base font-bold mb-0.5" style={{ color: plan.color }}>{plan.name}</div>
                        <div className="font-display text-2xl font-black">${plan.price}<span className="text-sm text-[#9d9bc4] font-normal">/mo</span></div>
                      </div>
                      {plan.tier === currentTier
                        ? <span className="text-xs bg-[#7c6aff]/15 border border-[#7c6aff]/30 text-[#7c6aff] px-3 py-1 rounded-full">Current</span>
                        : plan.tier > currentTier
                          ? <Button size="sm" onClick={() => handleUpgrade(plan.tier)} loading={upgrading === plan.tier}>Upgrade</Button>
                          : <Button size="sm" variant="ghost">Downgrade</Button>
                      }
                    </div>
                    <ul className="space-y-1.5">
                      {plan.features.map(f => (
                        <li key={f} className="flex items-center gap-2 text-xs text-[#9d9bc4]">
                          <span className="text-[#06d6a0]">✓</span> {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'industries' && (
              <div className="bg-[#16162a] border border-[#2a2848] rounded-xl p-6">
                <h2 className="font-display text-base font-bold mb-2">Industry Profile</h2>
                <p className="text-sm text-[#9d9bc4] mb-5">Your industries personalize AI search and recommendations.</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-5">
                  {INDUSTRIES.map(ind => (
                    <button key={ind.id} onClick={() => toggleIndustry(ind.id)}
                      className={cn('flex items-center gap-3 p-3 rounded-xl border text-left transition-all',
                        selectedIndustries.includes(ind.id) ? 'border-[#7c6aff] bg-[#7c6aff]/08' : 'border-[#2a2848] hover:border-[#3d3b6e]')}>
                      <div className={cn('w-4 h-4 rounded border flex items-center justify-center text-xs flex-shrink-0',
                        selectedIndustries.includes(ind.id) ? 'bg-[#7c6aff] border-[#7c6aff] text-white' : 'border-[#3d3b6e]')}>
                        {selectedIndustries.includes(ind.id) && '✓'}
                      </div>
                      <span className="text-lg">{ind.icon}</span>
                      <span className="text-sm text-[#f0eeff]">{ind.label}</span>
                    </button>
                  ))}
                </div>
                <Button onClick={handleSaveIndustries}>{saved ? '✓ Saved' : 'Save Industries'}</Button>
              </div>
            )}

            {activeTab === 'api' && (
              <div className="space-y-4">
                <div className="bg-[#16162a] border border-[#2a2848] rounded-xl p-6">
                  <h2 className="font-display text-base font-bold mb-2">MCP Server</h2>
                  <p className="text-sm text-[#9d9bc4] mb-4">Connect PromptVault to Claude Desktop, Cursor, Windsurf, or any MCP-compatible editor.</p>
                  <div className="bg-[#0a0a0f] border border-[#2a2848] rounded-lg p-4 mb-3">
                    <div className="text-xs text-[#5a5880] mb-2">Install</div>
                    <code className="text-xs text-[#9d9bc4] font-mono">npm install -g @promptvault/mcp-server</code>
                  </div>
                  <div className="bg-[#0a0a0f] border border-[#2a2848] rounded-lg p-4 mb-3">
                    <div className="text-xs text-[#5a5880] mb-2">Claude Desktop config</div>
                    <pre className="text-xs text-[#9d9bc4] font-mono whitespace-pre-wrap">{`{
  "mcpServers": {
    "promptvault": {
      "command": "promptvault-mcp",
      "args": ["--api-key", "YOUR_KEY"]
    }
  }
}`}</pre>
                  </div>
                  <div className="bg-[#0a0a0f] border border-[#2a2848] rounded-lg p-4">
                    <div className="text-xs text-[#5a5880] mb-2">HTTP endpoint (Cursor, Windsurf, VS Code)</div>
                    <code className="text-xs text-[#7c6aff] font-mono">{process.env.NEXT_PUBLIC_APP_URL || 'https://promptvault.ai'}/api/mcp</code>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
