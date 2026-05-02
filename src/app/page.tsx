import Link from 'next/link'
import { query } from '@/lib/db'

async function getCatalogCount(): Promise<number> {
  try {
    const rows = await query<{ total: string }>(
      'SELECT COUNT(*) as total FROM assets WHERE is_approved = true'
    )
    return parseInt(rows[0]?.total || '0')
  } catch {
    return 0
  }
}

const FEATURES = [
  { icon: '✦', color: '#7c6aff', title: 'God-Tier AI Search', desc: 'Describe what you need in plain English. Claude reads every asset and returns ranked, industry-personalized results in seconds.' },
  { icon: '◈', color: '#06d6a0', title: 'Industry Intelligence', desc: 'Tell us your industry once. Every response, recommendation, and example adapts automatically to your professional context.' },
  { icon: '⬡', color: '#f59e0b', title: 'VS Code Deep-Link Install', desc: 'One-click install of agents, instructions, and skills directly into VS Code, Cursor, or any compatible editor.' },
  { icon: '⊞', color: '#a855f7', title: '8 Asset Types', desc: 'System Prompts, Agents, Agent Loops, Tools, Skills, Workflows, Hooks, and Plugins — all in one unified library.' },
  { icon: '↑', color: '#ef4444', title: 'Upload & Contribute', desc: 'Add your own assets to the library. Build your reputation as an AI builder. Help thousands of professionals level up.' },
  { icon: '⊙', color: '#06d6a0', title: 'MCP Server', desc: 'Connect PromptVault directly to Claude Desktop, Cursor, or Windsurf via the Model Context Protocol.' },
]

const TIERS = [
  {
    name: 'Starter', price: 0, period: 'Forever free',
    color: '#3b82f6', glow: 'rgba(59,130,246,0.15)',
    features: ['System Prompts only', 'Keyword search', '10 saves per month', 'Basic AI assistance', 'Community access'],
    cta: 'Start Free', href: '/signup', featured: false,
  },
  {
    name: 'Pro', price: 19, period: 'per month',
    color: '#7c6aff', glow: 'rgba(124,106,255,0.2)',
    features: ['Prompts + Agents + Tools', 'God-tier AI semantic search', 'Unlimited saves', 'Industry personalization', 'Upload your own assets', 'VS Code install links'],
    cta: 'Start Pro Trial', href: '/signup?tier=2', featured: true,
  },
  {
    name: 'Elite', price: 49, period: 'per month',
    color: '#f59e0b', glow: 'rgba(245,158,11,0.15)',
    features: ['Everything in Pro', 'Workflows + Skills + Hooks', 'Claude Opus (God-tier AI)', 'MCP Server access', 'Priority support', 'Early access features'],
    cta: 'Go Elite', href: '/signup?tier=3', featured: false,
  },
]

const PLATFORMS = ['Cursor', 'Claude', 'Windsurf', 'Lovable', 'Devin', 'GPT-5', 'Manus', 'v0', 'Replit', 'Kiro', 'Gemini', 'Grok', 'Bolt', 'Zed', 'Warp']

export default async function LandingPage() {
  const catalogCount = await getCatalogCount()
  const assetCountLabel = catalogCount > 0 ? `${catalogCount}+` : '300+'

  const STATS = [
    { num: assetCountLabel, label: 'AI Assets', desc: 'Real production prompts' },
    { num: '73', label: 'Platforms', desc: 'Cursor, Claude, GPT & more' },
    { num: '8', label: 'Asset Types', desc: 'Agents, tools, skills & more' },
    { num: '86', label: 'Sources', desc: 'Repos & platforms crawled' },
  ]

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-[#f0eeff] overflow-x-hidden">

      {/* ── NAV ── */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-[#2a2848]/60 bg-[#0a0a0f]/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#7c6aff] to-[#06d6a0] flex items-center justify-center text-xs font-black text-white">P</div>
            <span className="font-display text-lg font-bold gradient-text">PromptVault</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm text-[#9d9bc4]">
            <a href="#features" className="hover:text-[#f0eeff] transition-colors">Features</a>
            <a href="#pricing" className="hover:text-[#f0eeff] transition-colors">Pricing</a>
            <Link href="/learn" className="hover:text-[#f0eeff] transition-colors">Learn</Link>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm text-[#9d9bc4] hover:text-[#f0eeff] transition-colors px-4 py-2">
              Sign In
            </Link>
            <Link href="/signup" className="text-sm font-semibold px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#7c6aff] to-[#6d5bfc] text-white hover:opacity-90 hover:-translate-y-0.5 transition-all shadow-lg shadow-[#7c6aff]/25">
              Get Started →
            </Link>
          </div>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section className="relative pt-32 pb-24 px-6 overflow-hidden">
        {/* Background effects */}
        <div className="absolute inset-0 grid-bg opacity-40 pointer-events-none" />
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[900px] h-[600px] rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(ellipse, rgba(124,106,255,0.08) 0%, transparent 70%)' }} />
        <div className="absolute top-40 right-10 w-80 h-80 rounded-full pointer-events-none animate-float"
          style={{ background: 'radial-gradient(circle, rgba(6,214,160,0.06) 0%, transparent 70%)' }} />
        <div className="absolute top-60 left-10 w-64 h-64 rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(168,85,247,0.05) 0%, transparent 70%)' }} />

        <div className="relative max-w-5xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full border border-[#7c6aff]/30 bg-[#7c6aff]/08 text-sm text-[#7c6aff] mb-8">
            <span className="w-2 h-2 rounded-full bg-[#06d6a0] animate-pulse-dot" />
            <span className="font-medium">{catalogCount > 0 ? catalogCount : '300+'} Real AI Assets — Live & Growing</span>
          </div>

          {/* Headline */}
          <h1 className="font-display text-5xl md:text-7xl lg:text-8xl font-black leading-[1.0] tracking-tight mb-6">
            <span className="text-[#f0eeff]">The Intelligence</span>
            <br />
            <span className="gradient-text">Library</span>
            <span className="text-[#f0eeff]"> for AI</span>
            <br />
            <span className="text-[#f0eeff]">Builders</span>
          </h1>

          {/* Sub */}
          <p className="text-lg md:text-xl text-[#9d9bc4] max-w-2xl mx-auto leading-relaxed mb-10">
            Real system prompts, agents, tools, skills, and workflows extracted from{' '}
            <span className="text-[#f0eeff] font-medium">73+ production AI platforms</span>.
            God-tier AI search, industry personalization, one-click VS Code install.
          </p>

          {/* CTAs */}
          <div className="flex items-center justify-center gap-4 flex-wrap mb-16">
            <Link href="/signup"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-[#7c6aff] to-[#6d5bfc] text-white font-semibold text-base hover:opacity-90 hover:-translate-y-1 transition-all shadow-xl shadow-[#7c6aff]/30">
              Start Free Trial
              <span className="ml-1">→</span>
            </Link>
            <Link href="/library"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl border border-[#2a2848] text-[#9d9bc4] font-semibold text-base hover:border-[#3d3b6e] hover:text-[#f0eeff] hover:-translate-y-1 transition-all">
              Browse Library
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto mb-16">
            {STATS.map(s => (
              <div key={s.label} className="bg-[#16162a] border border-[#2a2848] rounded-2xl p-5 text-center hover:border-[#3d3b6e] transition-colors">
                <div className="font-display text-3xl font-black gradient-text mb-1">{s.num}</div>
                <div className="text-sm font-semibold text-[#f0eeff] mb-0.5">{s.label}</div>
                <div className="text-xs text-[#5a5880]">{s.desc}</div>
              </div>
            ))}
          </div>

          {/* Platform strip */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="text-xs text-[#5a5880] mr-2">Assets from:</span>
            {PLATFORMS.map(p => (
              <span key={p} className="px-3 py-1 rounded-full text-xs bg-[#16162a] border border-[#2a2848] text-[#9d9bc4]">
                {p}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section id="features" className="py-24 px-6 border-t border-[#2a2848]/50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#2a2848] text-xs text-[#9d9bc4] mb-4">
              Everything you need
            </div>
            <h2 className="font-display text-4xl md:text-5xl font-black mb-4">
              Built for serious
              <span className="gradient-text"> AI builders</span>
            </h2>
            <p className="text-[#9d9bc4] text-lg max-w-xl mx-auto">
              Everything GitHub&apos;s free tool has — plus God-tier AI, industry context, and real monetization.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((f, i) => (
              <div key={f.title}
                className="group relative bg-[#16162a] border border-[#2a2848] rounded-2xl p-6 card-hover overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-px opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ background: `linear-gradient(90deg, transparent, ${f.color}50, transparent)` }} />
                <div className="w-11 h-11 rounded-xl flex items-center justify-center text-xl mb-5 border border-[#2a2848]"
                  style={{ background: `${f.color}15`, color: f.color }}>
                  {f.icon}
                </div>
                <h3 className="font-display text-base font-bold mb-2 text-[#f0eeff]">{f.title}</h3>
                <p className="text-sm text-[#9d9bc4] leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="py-24 px-6 border-t border-[#2a2848]/50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-display text-4xl md:text-5xl font-black mb-4">
              From search to <span className="gradient-text">deploy</span>
            </h2>
            <p className="text-[#9d9bc4] text-lg">Four steps to the perfect AI asset</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { step: '01', title: 'Tell us your industry', desc: 'One-time setup. Every result adapts to your professional context forever.', color: '#7c6aff' },
              { step: '02', title: 'Describe what you need', desc: `Type in plain English. Our God-tier AI reads ${assetCountLabel} assets and ranks the best matches.`, color: '#a855f7' },
              { step: '03', title: 'Explore & analyze', desc: 'Open any asset. Ask AI why it works, how to adapt it, what makes it effective.', color: '#06d6a0' },
              { step: '04', title: 'Deploy instantly', desc: 'Copy, one-click install to VS Code, or pull via MCP from your AI editor.', color: '#f59e0b' },
            ].map((s, i) => (
              <div key={s.step} className="relative">
                {i < 3 && (
                  <div className="hidden md:block absolute top-8 left-full w-full h-px z-10"
                    style={{ background: 'linear-gradient(90deg, var(--border2), transparent)' }} />
                )}
                <div className="bg-[#16162a] border border-[#2a2848] rounded-2xl p-6 h-full">
                  <div className="font-display text-4xl font-black mb-3" style={{ color: s.color, opacity: 0.4 }}>{s.step}</div>
                  <h3 className="font-display text-sm font-bold mb-2 text-[#f0eeff]">{s.title}</h3>
                  <p className="text-xs text-[#9d9bc4] leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PRICING ── */}
      <section id="pricing" className="py-24 px-6 border-t border-[#2a2848]/50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#2a2848] text-xs text-[#9d9bc4] mb-4">
              Simple, transparent pricing
            </div>
            <h2 className="font-display text-4xl md:text-5xl font-black mb-4">
              Start free. <span className="gradient-text">Scale when ready.</span>
            </h2>
            <p className="text-[#9d9bc4] text-lg">No credit card required for Starter.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TIERS.map(tier => (
              <div key={tier.name} className="relative flex flex-col rounded-2xl overflow-hidden"
                style={{ background: tier.featured ? `linear-gradient(145deg, #16162a, #1e1e34)` : '#16162a',
                         border: `1px solid ${tier.featured ? tier.color + '50' : '#2a2848'}`,
                         boxShadow: tier.featured ? `0 0 60px ${tier.glow}, 0 0 120px ${tier.glow}` : 'none' }}>
                {tier.featured && (
                  <div className="absolute top-0 left-0 right-0 h-px"
                    style={{ background: `linear-gradient(90deg, transparent, ${tier.color}, transparent)` }} />
                )}
                {tier.featured && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-10">
                    <span className="px-4 py-1 rounded-full text-xs font-bold text-white"
                      style={{ background: tier.color }}>
                      Most Popular
                    </span>
                  </div>
                )}
                <div className="p-7 flex-1">
                  <div className="font-display text-xl font-bold mb-1" style={{ color: tier.color }}>{tier.name}</div>
                  <div className="flex items-baseline gap-1 mt-3 mb-1">
                    <span className="font-display text-5xl font-black text-[#f0eeff]">${tier.price}</span>
                    {tier.price > 0 && <span className="text-[#5a5880] text-sm">/{tier.period.split(' ')[0]}</span>}
                  </div>
                  <div className="text-xs text-[#5a5880] mb-6">{tier.period}</div>
                  <ul className="space-y-3 mb-8">
                    {tier.features.map(f => (
                      <li key={f} className="flex items-start gap-2.5 text-sm text-[#9d9bc4]">
                        <span className="text-[#06d6a0] mt-0.5 flex-shrink-0 font-bold">✓</span>
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="px-7 pb-7">
                  <Link href={tier.href}
                    className="block text-center py-3.5 rounded-xl font-semibold text-sm transition-all"
                    style={{
                      background: tier.featured ? `linear-gradient(135deg, ${tier.color}, #6d5bfc)` : 'transparent',
                      color: tier.featured ? '#fff' : tier.color,
                      border: tier.featured ? 'none' : `1px solid ${tier.color}40`,
                    }}>
                    {tier.cta}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <section className="py-20 px-6 border-t border-[#2a2848]/50">
        <div className="max-w-3xl mx-auto text-center">
          <div className="relative bg-[#16162a] border border-[#7c6aff]/20 rounded-3xl p-12 overflow-hidden">
            <div className="absolute inset-0 grid-bg opacity-30 pointer-events-none" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full pointer-events-none"
              style={{ background: 'radial-gradient(circle, rgba(124,106,255,0.08) 0%, transparent 70%)' }} />
            <div className="relative">
              <h2 className="font-display text-4xl md:text-5xl font-black mb-4">
                Start building smarter
                <br />
                <span className="gradient-text">with AI today</span>
              </h2>
              <p className="text-[#9d9bc4] text-lg mb-8 max-w-xl mx-auto">
                Join thousands of AI builders who use PromptVault to find, understand, and deploy the best AI assets on the planet.
              </p>
              <Link href="/signup"
                className="inline-flex items-center gap-2 px-10 py-4 rounded-2xl bg-gradient-to-r from-[#7c6aff] to-[#6d5bfc] text-white font-bold text-base hover:opacity-90 hover:-translate-y-1 transition-all shadow-xl shadow-[#7c6aff]/30">
                Get Started Free →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="border-t border-[#2a2848]/50 py-12 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-[#7c6aff] to-[#06d6a0] flex items-center justify-center text-xs font-black text-white">P</div>
            <span className="font-display font-bold gradient-text">PromptVault</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-[#5a5880]">
            <Link href="/learn" className="hover:text-[#9d9bc4] transition-colors">Learning Hub</Link>
            <Link href="/library" className="hover:text-[#9d9bc4] transition-colors">Library</Link>
            <Link href="/login" className="hover:text-[#9d9bc4] transition-colors">Sign In</Link>
          </div>
          <p className="text-xs text-[#5a5880]">© 2026 PromptVault · The AI Asset Intelligence Library</p>
        </div>
      </footer>
    </div>
  )
}
