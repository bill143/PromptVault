'use client'
import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'

interface TopBarProps {
  industryLabel?: string
}

function SearchInput({ onSearch }: { onSearch: (q: string) => void }) {
  const searchParams = useSearchParams()
  const [query, setQuery] = useState(searchParams?.get('q') || '')

  useEffect(() => {
    const timer = setTimeout(() => { if (query !== undefined) onSearch(query) }, 400)
    return () => clearTimeout(timer)
  }, [query, onSearch])

  return (
    <Input
      value={query}
      onChange={e => setQuery(e.target.value)}
      placeholder="Search by keyword, platform, type..."
      leftIcon={<span className="text-sm">🔍</span>}
      className="h-9 text-sm"
    />
  )
}

export function TopBar({ industryLabel }: TopBarProps) {
  const router = useRouter()

  function handleSearch(q: string) {
    if (q) router.push(`/library?q=${encodeURIComponent(q)}`)
    else router.push('/library')
  }

  return (
    <header className="h-14 bg-[#12121a] border-b border-[#2a2848] flex items-center gap-3 px-5 sticky top-0 z-30">
      <div className="flex-1">
        <Suspense fallback={<Input placeholder="Search..." className="h-9 text-sm" leftIcon={<span className="text-sm">🔍</span>} />}>
          <SearchInput onSearch={handleSearch} />
        </Suspense>
      </div>
      <Button size="sm" variant="ghost" onClick={() => router.push('/library?ai=1')}
        className="border-[#7c6aff]/40 text-[#7c6aff] bg-[#7c6aff]/10 hover:bg-[#7c6aff]/20 whitespace-nowrap">
        ✦ AI Search
      </Button>
      {industryLabel && (
        <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 bg-[#06d6a0]/10 border border-[#06d6a0]/20 rounded-full text-xs text-[#06d6a0] font-medium whitespace-nowrap">
          {industryLabel}
        </div>
      )}
    </header>
  )
}
