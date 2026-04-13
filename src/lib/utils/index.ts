import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { Industry, AssetType, Rarity, SubscriptionTier } from '@/types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const INDUSTRIES: Industry[] = [
  { id: 'construction', label: 'Construction & Federal Contracting', icon: '🏗', description: 'General contracting, SDVOSB, federal projects' },
  { id: 'architecture', label: 'Architecture & Engineering', icon: '📐', description: 'Design, structural, MEP engineering' },
  { id: 'legal', label: 'Legal & Compliance', icon: '⚖️', description: 'Law firms, legal ops, compliance teams' },
  { id: 'healthcare', label: 'Healthcare & Medical', icon: '🏥', description: 'Hospitals, clinics, health tech' },
  { id: 'finance', label: 'Finance & Banking', icon: '💰', description: 'Investment, banking, fintech' },
  { id: 'marketing', label: 'Marketing & Advertising', icon: '📣', description: 'Digital marketing, agencies, brand' },
  { id: 'realestate', label: 'Real Estate', icon: '🏢', description: 'Commercial, residential, PropTech' },
  { id: 'education', label: 'Education & E-Learning', icon: '📚', description: 'EdTech, curriculum, training' },
  { id: 'tech', label: 'Technology & Software', icon: '💻', description: 'SaaS, development, DevOps' },
  { id: 'hr', label: 'Human Resources', icon: '👥', description: 'Recruiting, people ops, HR tech' },
  { id: 'sales', label: 'Sales & Business Development', icon: '📈', description: 'Revenue, CRM, sales enablement' },
  { id: 'logistics', label: 'Logistics & Supply Chain', icon: '🚚', description: 'Shipping, warehousing, operations' },
  { id: 'government', label: 'Government & Public Sector', icon: '🏛️', description: 'Federal, state, municipal' },
  { id: 'hospitality', label: 'Hospitality & Events', icon: '🎪', description: 'Hotels, restaurants, events' },
  { id: 'nonprofit', label: 'Non-Profit & NGO', icon: '🤝', description: 'Charities, foundations, social impact' },
  { id: 'media', label: 'Media & Entertainment', icon: '🎬', description: 'Film, streaming, content creation' },
  { id: 'ecommerce', label: 'E-Commerce & Retail', icon: '🛍️', description: 'Online stores, marketplace, DTC' },
  { id: 'security', label: 'Cybersecurity', icon: '🔐', description: 'InfoSec, pentesting, compliance' },
]

export const ASSET_TYPE_COLORS: Record<AssetType, string> = {
  'System Prompt': 'bg-violet-500/10 text-violet-400 border-violet-500/20',
  'Agent': 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  'Agent Loop': 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  'Tool Definition': 'bg-orange-500/10 text-orange-400 border-orange-500/20',
  'Skill': 'bg-red-500/10 text-red-400 border-red-500/20',
  'Workflow': 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  'Hook': 'bg-pink-500/10 text-pink-400 border-pink-500/20',
  'Plugin': 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
  'Instruction': 'bg-teal-500/10 text-teal-400 border-teal-500/20',
  'Rule': 'bg-slate-500/10 text-slate-400 border-slate-500/20',
}

export const RARITY_COLORS: Record<Rarity, string> = {
  Common: 'text-slate-400',
  Uncommon: 'text-emerald-400',
  Rare: 'text-violet-400',
  Legendary: 'text-amber-400',
}

export const RARITY_BORDER: Record<Rarity, string> = {
  Common: 'border-t-slate-600',
  Uncommon: 'border-t-emerald-500',
  Rare: 'border-t-violet-500',
  Legendary: 'border-t-amber-400',
}

export const TIER_COLORS: Record<SubscriptionTier, string> = {
  1: 'text-blue-400',
  2: 'text-violet-400',
  3: 'text-amber-400',
}

export const TIER_NAMES: Record<SubscriptionTier, string> = {
  1: 'Starter',
  2: 'Pro',
  3: 'Elite',
}

export const ASSET_TYPES: AssetType[] = [
  'System Prompt', 'Agent', 'Agent Loop', 'Tool Definition',
  'Skill', 'Workflow', 'Hook', 'Plugin', 'Instruction', 'Rule'
]

export function formatNumber(n: number): string {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`
  return String(n)
}

export function timeAgo(date: string): string {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000)
  if (seconds < 60) return 'just now'
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
  if (seconds < 2592000) return `${Math.floor(seconds / 86400)}d ago`
  return new Date(date).toLocaleDateString()
}

export function getVSCodeInstallUrl(assetType: string, rawUrl: string): string {
  const typeMap: Record<string, string> = {
    'Agent': 'agent',
    'Instruction': 'instructions',
    'Skill': 'skill',
  }
  const type = typeMap[assetType]
  if (!type) return ''
  return `https://aka.ms/promptvault/install/${type}?url=${encodeURIComponent(rawUrl)}`
}
