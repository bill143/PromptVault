'use client'
import { useState, useRef } from 'react'
import { Sidebar } from '@/components/layout/Sidebar'
import { TopBar } from '@/components/layout/TopBar'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { ASSET_TYPES } from '@/lib/utils'

export default function UploadPage() {
  const [title, setTitle] = useState('')
  const [platform, setPlatform] = useState('')
  const [type, setType] = useState('System Prompt')
  const [content, setContent] = useState('')
  const [tags, setTags] = useState('')
  const [tier, setTier] = useState(1)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = ev => {
      setContent(ev.target?.result as string)
      if (!title) setTitle(file.name.replace(/\.[^.]+$/, ''))
    }
    reader.readAsText(file)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim() || !content.trim()) {
      setError('Title and content are required.')
      return
    }
    setLoading(true)
    setError('')

    const formData = new FormData()
    formData.append('title', title)
    formData.append('platform', platform || 'Custom')
    formData.append('type', type)
    formData.append('content', content)
    formData.append('tags', JSON.stringify(tags.split(',').map(t => t.trim()).filter(Boolean)))
    formData.append('tier', String(tier))

    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData })
      const data = await res.json()
      if (data.success) {
        setSuccess(true)
        setTitle(''); setPlatform(''); setContent(''); setTags(''); setTier(1)
      } else {
        setError(data.error || 'Upload failed. Please try again.')
      }
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex h-screen bg-[#0a0a0f]">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar />
        <main className="flex-1 overflow-y-auto p-6 max-w-3xl">
          <div className="mb-6">
            <h1 className="font-display text-2xl font-bold mb-1">Upload Asset</h1>
            <p className="text-sm text-[#9d9bc4]">
              Contribute to the PromptVault library. All uploads are reviewed and credited to your profile.
            </p>
          </div>

          {success && (
            <div className="bg-[#06d6a0]/10 border border-[#06d6a0]/30 text-[#06d6a0] rounded-xl p-4 mb-6 flex items-center gap-3">
              <span className="text-xl">✓</span>
              <div>
                <div className="font-semibold text-sm">Asset uploaded successfully!</div>
                <div className="text-xs opacity-80">Your asset is now live in the library.</div>
              </div>
            </div>
          )}

          {/* Drop zone */}
          <div
            onClick={() => fileRef.current?.click()}
            className="border-2 border-dashed border-[#3d3b6e] rounded-xl p-10 text-center cursor-pointer hover:border-[#7c6aff] hover:bg-[#7c6aff]/03 transition-all mb-6"
          >
            <div className="text-4xl mb-3 opacity-50">📤</div>
            <div className="text-base font-semibold text-[#9d9bc4] mb-1">Drop your asset file here</div>
            <div className="text-sm text-[#5a5880]">Supports .txt, .json, .md, .yaml — or fill in the form below</div>
            <input ref={fileRef} type="file" accept=".txt,.json,.md,.yaml,.yml" onChange={handleFileUpload} className="hidden" />
          </div>

          <form onSubmit={handleSubmit} className="bg-[#16162a] border border-[#2a2848] rounded-xl p-6 space-y-5">
            <h2 className="font-display text-base font-bold">Asset Details</h2>

            <Input label="Asset Title *" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. My Custom Construction PM Agent" required />
            <Input label="Platform / Source" value={platform} onChange={e => setPlatform(e.target.value)} placeholder="e.g. Custom, Claude, GPT-4, Cursor" />

            <div>
              <label className="block text-xs text-[#9d9bc4] mb-1.5 font-medium">Asset Type</label>
              <select
                value={type}
                onChange={e => setType(e.target.value)}
                className="w-full bg-[#1a1a26] border border-[#2a2848] rounded-lg px-3.5 py-2.5 text-sm text-[#f0eeff] outline-none focus:border-[#7c6aff] cursor-pointer"
              >
                {ASSET_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs text-[#9d9bc4] mb-1.5 font-medium">Tier Level</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { tier: 1, name: 'Starter', color: '#3b82f6', desc: 'Free users' },
                  { tier: 2, name: 'Pro', color: '#7c6aff', desc: '$19/mo' },
                  { tier: 3, name: 'Elite', color: '#f59e0b', desc: '$49/mo' },
                ].map(t => (
                  <button
                    key={t.tier}
                    type="button"
                    onClick={() => setTier(t.tier)}
                    className={`p-3 rounded-xl border text-center transition-all ${tier === t.tier ? 'border-[#7c6aff] bg-[#7c6aff]/08' : 'border-[#2a2848] bg-[#1a1a26] hover:border-[#3d3b6e]'}`}
                  >
                    <div className="text-xs font-bold mb-0.5" style={{ color: t.color }}>{t.name}</div>
                    <div className="text-[10px] text-[#5a5880]">{t.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#9d9bc4] mb-1.5 font-medium">Content *</label>
              <textarea
                value={content}
                onChange={e => setContent(e.target.value)}
                placeholder="Paste your prompt, agent definition, tool schema, workflow, or instruction here..."
                required
                className="w-full bg-[#1a1a26] border border-[#2a2848] rounded-lg px-3.5 py-2.5 text-sm text-[#f0eeff] placeholder:text-[#5a5880] outline-none focus:border-[#7c6aff] resize-none min-h-[200px] font-mono"
              />
              {content && (
                <div className="text-xs text-[#5a5880] mt-1">{content.length.toLocaleString()} characters</div>
              )}
            </div>

            <Input
              label="Tags (comma separated)"
              value={tags}
              onChange={e => setTags(e.target.value)}
              placeholder="e.g. construction, agentic, coding, tool-use"
            />

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-lg px-4 py-3">
                {error}
              </div>
            )}

            <Button type="submit" loading={loading} className="w-full justify-center">
              Upload Asset →
            </Button>
          </form>
        </main>
      </div>
    </div>
  )
}
