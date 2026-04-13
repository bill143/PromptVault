import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { query } from '@/lib/db'
import { semanticAssetSearch, analyzeAsset } from '@/lib/anthropic/client'
import type { Asset } from '@/types'

export async function POST(request: NextRequest) {
  const { userId } = await auth()
  const body = await request.json()
  const { mode, query: searchQuery, asset, question, industries, tier = 1 } = body

  if (!mode) return NextResponse.json({ error: 'mode required' }, { status: 400 })

  let userTier = tier
  let userIndustries = industries || []

  if (userId) {
    const rows = await query('SELECT subscription_tier, industries FROM profiles WHERE id = $1', [userId])
    if (rows[0]) {
      userTier = rows[0].subscription_tier
      userIndustries = rows[0].industries || industries || []
    }
  }

  try {
    if (mode === 'search') {
      if (!searchQuery) return NextResponse.json({ error: 'query required' }, { status: 400 })
      const assets = await query(
        'SELECT id, title, platform, type, tier, preview FROM assets WHERE is_approved = true AND tier <= $1 LIMIT 80',
        [userTier]
      )
      const result = await semanticAssetSearch(searchQuery, assets as Asset[], userIndustries, userTier)
      return NextResponse.json({ success: true, result })
    }

    if (mode === 'analyze') {
      if (!asset || !question) return NextResponse.json({ error: 'asset and question required' }, { status: 400 })
      const result = await analyzeAsset(asset, question, userIndustries, userTier)
      return NextResponse.json({ success: true, result })
    }

    return NextResponse.json({ error: 'Invalid mode' }, { status: 400 })
  } catch (error: any) {
    console.error('AI search error:', error)
    return NextResponse.json({ error: 'AI service error. Please try again.' }, { status: 500 })
  }
}
