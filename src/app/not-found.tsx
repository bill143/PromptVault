import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Page not found — PromptVault',
  description: 'The page you are looking for does not exist.',
}

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#0a0a0f] text-[#f0eeff] flex flex-col">
      <nav className="border-b border-[#2a2848]/60 bg-[#0a0a0f]/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#7c6aff] to-[#06d6a0] flex items-center justify-center text-xs font-black text-white">
              P
            </div>
            <span className="font-display text-lg font-bold gradient-text">PromptVault</span>
          </Link>
        </div>
      </nav>

      <main className="flex-1 flex items-center justify-center px-6 py-20 relative overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-30 pointer-events-none" />
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(ellipse, rgba(124,106,255,0.08) 0%, transparent 70%)' }}
        />

        <div className="relative max-w-xl text-center">
          <div className="font-display text-[140px] md:text-[180px] font-black leading-none gradient-text mb-2">
            404
          </div>
          <h1 className="font-display text-3xl md:text-4xl font-black mb-4 text-[#f0eeff]">
            That asset isn&apos;t in the vault.
          </h1>
          <p className="text-[#9d9bc4] text-base md:text-lg leading-relaxed mb-10 max-w-md mx-auto">
            The page you&apos;re looking for doesn&apos;t exist or was moved. The library has 300+ real AI assets — try one of these instead.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/library"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-gradient-to-r from-[#7c6aff] to-[#6d5bfc] text-white font-semibold text-sm hover:opacity-90 hover:-translate-y-0.5 transition-all shadow-lg shadow-[#7c6aff]/25"
            >
              Browse the library →
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl border border-[#2a2848] text-[#9d9bc4] font-semibold text-sm hover:border-[#3d3b6e] hover:text-[#f0eeff] hover:-translate-y-0.5 transition-all"
            >
              Back home
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}
