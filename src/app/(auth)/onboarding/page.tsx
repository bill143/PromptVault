'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useUser } from '@clerk/nextjs'
import { Button } from '@/components/ui/Button'
import { INDUSTRIES, cn } from '@/lib/utils'

export default function OnboardingPage() {
  const router = useRouter()
  const { user } = useUser()
  const [selected, setSelected] = useState<string[]>(['construction'])
  const [loading, setLoading] = useState(false)

  function toggle(id: string) {
    setSelected(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id])
  }

  async function handleComplete() {
    if (selected.length === 0) return
    setLoading(true)
    try {
      // Save industries to Clerk user metadata
      await user?.update({ unsafeMetadata: { industries: selected, onboarding_complete: true, subscription_tier: 1 } })
      // Create profile in Neon DB
      await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ industries: selected }),
      })
    } catch (e) {
      console.error(e)
    }
    router.push('/library')
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center p-6">
      <div className="w-full max-w-2xl">
        <div className="mb-6">
          <div className="flex items-center justify-between text-xs text-[#5a5880] mb-2">
            <span>Step 2 of 2 — Industry Profile</span><span>100%</span>
          </div>
          <div className="h-1 bg-[#1a1a26] rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-[#7c6aff] to-[#06d6a0] rounded-full w-full" />
          </div>
        </div>
        <div className="bg-[#16162a] border border-[#2a2848] rounded-2xl p-8">
          <div className="mb-6">
            <div className="text-xs font-bold text-[#7c6aff] uppercase tracking-widest mb-2">Industry Profile</div>
            <h1 className="font-display text-2xl font-bold mb-2">What&apos;s your industry?</h1>
            <p className="text-sm text-[#9d9bc4] leading-relaxed">
              Select all that apply. PromptVault will personalize every recommendation and AI response to your world.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-6 max-h-[400px] overflow-y-auto pr-1">
            {INDUSTRIES.map(ind => (
              <button key={ind.id} onClick={() => toggle(ind.id)}
                className={cn('flex items-center gap-3 p-3 rounded-xl border text-left transition-all',
                  selected.includes(ind.id)
                    ? 'border-[#7c6aff] bg-[#7c6aff]/08 text-[#7c6aff]'
                    : 'border-[#2a2848] bg-[#1a1a26] text-[#9d9bc4] hover:border-[#3d3b6e]')}>
                <div className={cn('w-5 h-5 rounded border flex items-center justify-center text-xs flex-shrink-0 transition-all',
                  selected.includes(ind.id) ? 'border-[#7c6aff] bg-[#7c6aff] text-white' : 'border-[#3d3b6e]')}>
                  {selected.includes(ind.id) && '✓'}
                </div>
                <span className="text-lg">{ind.icon}</span>
                <span className="text-sm font-medium">{ind.label}</span>
              </button>
            ))}
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#5a5880]">{selected.length} selected</span>
            <Button onClick={handleComplete} loading={loading} disabled={selected.length === 0}>
              Enter PromptVault →
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
