import Anthropic from '@anthropic-ai/sdk'
import type { Asset, SubscriptionTier } from '@/types'

function getClient() {
  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey || apiKey === 'placeholder') throw new Error('ANTHROPIC_API_KEY is not configured')
  return new Anthropic({ apiKey })
}

function getModelForTier(tier: SubscriptionTier): string {
  switch (tier) {
    case 3: return 'claude-opus-4-5'
    case 2: return 'claude-sonnet-4-5'
    default: return 'claude-haiku-4-5-20251001'
  }
}

export async function semanticAssetSearch(
  query: string,
  assets: Asset[],
  userIndustries: string[],
  tier: SubscriptionTier
): Promise<string> {
  const client = getClient()
  const model = getModelForTier(tier)
  const industryContext = userIndustries.join(', ') || 'general'
  const assetSummary = assets
    .slice(0, 60)
    .map(a => `ID:${a.id} | ${a.title} | ${a.type} | ${a.platform} | Tier:${a.tier}`)
    .join('\n')

  const message = await client.messages.create({
    model,
    max_tokens: 1024,
    system: `You are a world-class AI asset librarian for PromptVault. The user works in: ${industryContext}.
Analyze their query and recommend the top 4-5 most relevant assets from the library with specific reasoning tailored to their industry context.
Format your response with clear asset titles bolded, followed by 1-2 sentences explaining why it matches their needs in their specific industry.
Be expert, precise, and actionable. Keep total response under 500 words.`,
    messages: [{
      role: 'user',
      content: `My query: "${query}"\n\nAvailable assets:\n${assetSummary}\n\nRecommend the best matching assets with industry-specific reasoning for someone in: ${industryContext}`
    }]
  })

  return message.content[0].type === 'text' ? message.content[0].text : ''
}

export async function analyzeAsset(
  asset: Asset,
  question: string,
  userIndustries: string[],
  tier: SubscriptionTier
): Promise<string> {
  const client = getClient()
  const model = getModelForTier(tier)
  const industryContext = userIndustries.join(', ') || 'general'

  const message = await client.messages.create({
    model,
    max_tokens: 1024,
    system: `You are a PhD-level AI prompt engineering expert. The user works in: ${industryContext}.
Analyze the provided AI asset and answer their specific question with deep expertise.
Always connect your analysis to practical applications in their industry.
Be precise, expert, and actionable. Max 400 words.`,
    messages: [{
      role: 'user',
      content: `Asset: "${asset.title}" (${asset.type} from ${asset.platform})\n\nContent:\n${asset.content}\n\n---\nQuestion: ${question}`
    }]
  })

  return message.content[0].type === 'text' ? message.content[0].text : ''
}

export async function detectIndustryFromAnswers(answers: Record<string, string>): Promise<string[]> {
  const client = getClient()
  const message = await client.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 200,
    system: 'You are an industry classifier. Return ONLY a JSON array of industry IDs. Available IDs: construction, architecture, legal, healthcare, finance, marketing, realestate, education, tech, hr, sales, logistics, government, hospitality, nonprofit, media, ecommerce, security',
    messages: [{
      role: 'user',
      content: `Based on these onboarding answers, return the most relevant industry IDs as a JSON array:\n${JSON.stringify(answers)}`
    }]
  })

  try {
    const text = message.content[0].type === 'text' ? message.content[0].text : '[]'
    return JSON.parse(text.match(/\[[\s\S]*\]/)?.[0] || '[]')
  } catch {
    return ['tech']
  }
}
