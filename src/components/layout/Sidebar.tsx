'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useUser, SignOutButton } from '@clerk/nextjs'
import { PlanBadge } from '@/components/ui/Badge'
import { cn } from '@/lib/utils'

const NAV_ITEMS = [
  { href: '/library', label: 'Browse Library', icon: '⊞' },
  { href: '/saved', label: 'Saved', icon: '★' },
  { href: '/upload', label: 'Upload Asset', icon: '↑' },
  { href: '/learn', label: 'Learning Hub', icon: '📖' },
  { href: '/settings', label: 'Settings', icon: '⚙' },
]

const TYPE_FILTERS = [
  { label: 'System Prompts', type: 'System Prompt', icon: '💬' },
  { label: 'Agents', type: 'Agent', icon: '🤖' },
  { label: 'Agent Loops', type: 'Agent Loop', icon: '🔄' },
  { label: 'Tool Definitions', type: 'Tool Definition', icon: '🔧' },
  { label: 'Skills', type: 'Skill', icon: '⭐' },
  { label: 'Workflows', type: 'Workflow', icon: '⚡' },
  { label: 'Hooks', type: 'Hook', icon: '🪝' },
  { label: 'Plugins', type: 'Plugin', icon: '🔌' },
]

export function Sidebar() {
  const pathname = usePathname()
  const { user, isSignedIn } = useUser()
  const tier = (user?.unsafeMetadata?.subscription_tier as number) || 1
  const initials = user?.fullName?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || 'PV'

  return (
    <aside className="w-56 min-w-56 bg-[#12121a] border-r border-[#2a2848] flex flex-col h-screen sticky top-0">
      <div className="px-5 py-5 border-b border-[#2a2848]">
        <Link href="/" className="font-display text-lg font-bold gradient-text">PromptVault</Link>
      </div>

      <nav className="flex-1 overflow-y-auto py-3">
        <div className="px-3 mb-4">
          {NAV_ITEMS.map(item => (
            <Link key={item.href} href={item.href} prefetch={false}
              className={cn('flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors mb-0.5',
                pathname === item.href || pathname?.startsWith(item.href + '/')
                  ? 'bg-[#7c6aff]/15 text-[#7c6aff]'
                  : 'text-[#9d9bc4] hover:bg-[#1a1a26] hover:text-[#f0eeff]')}>
              <span className="text-base w-5 text-center">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </div>

        <div className="px-3">
          <p className="px-3 py-1 text-[10px] font-bold text-[#5a5880] uppercase tracking-widest mb-1">Filter by Type</p>
          {TYPE_FILTERS.map(item => (
            <Link key={item.type} href={`/library?type=${encodeURIComponent(item.type)}`} prefetch={false}
              className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs text-[#9d9bc4] hover:bg-[#1a1a26] hover:text-[#f0eeff] transition-colors mb-0.5">
              <span className="w-4 text-center">{item.icon}</span>{item.label}
            </Link>
          ))}
        </div>
      </nav>

      <div className="p-3 border-t border-[#2a2848]">
        {isSignedIn ? (
          <div>
            <Link href="/settings" className="flex items-center gap-3 p-3 bg-[#1a1a26] rounded-xl hover:bg-[#22223a] transition-colors mb-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#7c6aff] to-[#a855f7] flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                {user?.imageUrl ? <img src={user.imageUrl} className="w-8 h-8 rounded-full" alt="" /> : initials}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-[#f0eeff] truncate">{user?.fullName}</p>
                <PlanBadge tier={tier as 1|2|3} />
              </div>
            </Link>
            <SignOutButton redirectUrl="/">
              <button className="w-full text-xs text-[#5a5880] hover:text-[#9d9bc4] py-1 transition-colors">
                Sign out
              </button>
            </SignOutButton>
          </div>
        ) : (
          <Link href="/login" className="flex items-center justify-center gap-2 p-3 border border-[#2a2848] rounded-xl text-sm text-[#9d9bc4] hover:border-[#7c6aff] hover:text-[#7c6aff] transition-colors">
            Sign In
          </Link>
        )}
      </div>
    </aside>
  )
}
