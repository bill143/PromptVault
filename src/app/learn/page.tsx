import Link from 'next/link'
import { Sidebar } from '@/components/layout/Sidebar'
import { TopBar } from '@/components/layout/TopBar'

const TRACKS = [
  {
    id: 'fundamentals',
    label: 'Fundamentals',
    color: '#7c6aff',
    icon: '📚',
    articles: [
      { slug: 'what-are-agents-skills-instructions', title: 'What are Agents, Skills & Instructions?', time: 8 },
      { slug: 'agents-and-subagents', title: 'Agents and Sub-Agents', time: 12 },
      { slug: 'agentic-workflows', title: 'Agentic Workflows', time: 10 },
      { slug: 'automating-with-hooks', title: 'Automating with Hooks', time: 7 },
      { slug: 'understanding-mcp-servers', title: 'Understanding MCP Servers', time: 15 },
    ],
  },
  {
    id: 'reference',
    label: 'Reference',
    color: '#06d6a0',
    icon: '📖',
    articles: [
      { slug: 'terminology-glossary', title: 'AI Asset Terminology Glossary', time: 20 },
      { slug: 'prompt-engineering-guide', title: 'Prompt Engineering Guide', time: 25 },
      { slug: 'tool-definition-reference', title: 'Tool Definition Reference', time: 18 },
    ],
  },
  {
    id: 'hands-on',
    label: 'Hands-On',
    color: '#f59e0b',
    icon: '🔨',
    articles: [
      { slug: 'building-custom-agents', title: 'Building Custom Agents', time: 20 },
      { slug: 'creating-effective-skills', title: 'Creating Effective Skills', time: 15 },
      { slug: 'defining-custom-instructions', title: 'Defining Custom Instructions', time: 12 },
      { slug: 'before-after-customization', title: 'Before & After: Customization Examples', time: 10 },
    ],
  },
  {
    id: 'advanced',
    label: 'Advanced',
    color: '#ef4444',
    icon: '⚡',
    articles: [
      { slug: 'mcp-server-from-scratch', title: 'Building an MCP Server from Scratch', time: 35 },
      { slug: 'multi-agent-orchestration', title: 'Multi-Agent Orchestration', time: 30 },
      { slug: 'god-tier-prompt-patterns', title: 'God-Tier Prompt Patterns', time: 25 },
    ],
  },
]

export default function LearnPage() {
  return (
    <div className="flex h-screen bg-[#0a0a0f]">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar />
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-4xl">
            <div className="mb-8">
              <h1 className="font-display text-3xl font-black mb-2">Learning Hub</h1>
              <p className="text-[#9d9bc4]">
                Master AI agents, prompts, tools, and workflows. From fundamentals to advanced patterns.
              </p>
            </div>

            <div className="space-y-8">
              {TRACKS.map(track => (
                <div key={track.id}>
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-2xl">{track.icon}</span>
                    <h2 className="font-display text-xl font-bold" style={{ color: track.color }}>
                      {track.label}
                    </h2>
                    <div className="h-px flex-1 bg-[#2a2848]" />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {track.articles.map(article => (
                      <Link
                        key={article.slug}
                        href={`/learn/${article.slug}`}
                        className="flex items-center justify-between bg-[#16162a] border border-[#2a2848] rounded-xl p-4 hover:border-[#3d3b6e] hover:bg-[#1e1e34] transition-all group"
                      >
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-semibold text-[#f0eeff] group-hover:text-[#7c6aff] transition-colors truncate">
                            {article.title}
                          </div>
                          <div className="text-xs text-[#5a5880] mt-0.5">{article.time} min read</div>
                        </div>
                        <div className="text-[#5a5880] group-hover:text-[#7c6aff] transition-colors ml-3 flex-shrink-0">
                          →
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* CLI Course */}
            <div className="mt-10 bg-gradient-to-br from-[#7c6aff]/10 to-[#06d6a0]/05 border border-[#7c6aff]/30 rounded-2xl p-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-[#7c6aff]/20 flex items-center justify-center text-2xl flex-shrink-0">
                  🎓
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold mb-1">Prompt Engineering Masterclass</h3>
                  <p className="text-sm text-[#9d9bc4] mb-4">
                    8-module guided course. Learn to build production-grade AI assets from scratch.
                    Covers system design, agent architecture, tool schemas, and real-world deployment.
                  </p>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {['Module 00: Foundations', 'Module 01: Personas', 'Module 02: Tool Use', 'Module 03: Agents', 'Module 04: Memory', 'Module 05: Multi-Agent', 'Module 06: MCP', 'Module 07: Production'].map(m => (
                      <span key={m} className="text-xs bg-[#7c6aff]/10 border border-[#7c6aff]/20 text-[#7c6aff] px-2.5 py-1 rounded-full">
                        {m}
                      </span>
                    ))}
                  </div>
                  <Link
                    href="/learn/masterclass"
                    className="inline-flex items-center gap-2 px-5 py-2 bg-gradient-to-r from-[#7c6aff] to-[#6d5bfc] text-white rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity"
                  >
                    Start Course →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
