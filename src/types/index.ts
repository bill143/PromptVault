export type AssetType =
  | 'System Prompt'
  | 'Agent'
  | 'Agent Loop'
  | 'Tool Definition'
  | 'Skill'
  | 'Workflow'
  | 'Hook'
  | 'Plugin'
  | 'Instruction'
  | 'Rule'

export type Rarity = 'Common' | 'Uncommon' | 'Rare' | 'Legendary'

export type SubscriptionTier = 1 | 2 | 3

export interface Asset {
  id: string
  title: string
  platform: string
  type: AssetType
  content: string
  preview: string
  tags: string[]
  tier: SubscriptionTier
  rarity: Rarity
  chars: number
  source_repo?: string
  author_id?: string
  author_name?: string
  likes: number
  saves: number
  downloads: number
  vscode_installable: boolean
  created_at: string
  updated_at: string
}

export interface User {
  id: string
  email: string
  full_name: string
  avatar_url?: string
  subscription_tier: SubscriptionTier
  industries: string[]
  saves: string[]
  uploads: number
  created_at: string
}

export interface Industry {
  id: string
  label: string
  icon: string
  description: string
}

export interface LearnArticle {
  slug: string
  title: string
  description: string
  track: 'fundamentals' | 'reference' | 'hands-on' | 'advanced'
  reading_time: number
  content: string
  order: number
}

export interface SearchFilters {
  query: string
  type: AssetType | 'all'
  rarity: Rarity | 'all'
  tier: SubscriptionTier | 'all'
  platform: string
  tags: string[]
  sort: 'relevance' | 'newest' | 'popular' | 'az'
}

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  meta?: {
    total: number
    page: number
    limit: number
  }
}

export interface StripeProduct {
  priceId: string
  tier: SubscriptionTier
  name: string
  price: number
  features: string[]
}
