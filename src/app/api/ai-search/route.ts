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
    // Map upstream Anthropic API errors to actionable HTTP statuses + UI messages.
    // See NOTES.md → "AI Search error mapping" for the runbook.
    const upstreamStatus: number | undefined = error?.status
    const upstreamType: string | undefined =
      error?.error?.error?.type ?? error?.error?.type
    const upstreamMessage: string =
      error?.error?.error?.message ?? error?.error?.message ?? error?.message ?? ''

    // Sanitized server log: status + type + first 240 chars of message only.
    // Do NOT log the full error object — Anthropic responses can echo request
    // bodies in some edge cases, and request bodies contain user prompts.
    console.error('[ai-search] upstream error:', {
      status: upstreamStatus,
      type: upstreamType,
      message: upstreamMessage.slice(0, 240),
    })

    // Anthropic returns a 400 invalid_request_error when the account is
    // out of credits. Treat that as 503 (service unavailable) from our side.
    if (
      upstreamType === 'invalid_request_error' &&
      /credit balance/i.test(upstreamMessage)
    ) {
      return NextResponse.json(
        { error: 'AI search is temporarily over its budget. Please try again later.' },
        { status: 503 }
      )
    }
    if (upstreamType === 'rate_limit_error') {
      return NextResponse.json(
        { error: 'AI search is busy right now — please try again in a moment.' },
        { status: 429 }
      )
    }
    if (upstreamType === 'overloaded_error') {
      return NextResponse.json(
        { error: 'AI search is busy right now — please try again in a moment.' },
        { status: 503 }
      )
    }
    if (upstreamType === 'authentication_error') {
      return NextResponse.json(
        { error: 'AI search is misconfigured. Please contact support.' },
        { status: 500 }
      )
    }
    return NextResponse.json(
      { error: 'AI search encountered an unexpected error. Please try again.' },
      { status: 502 }
    )
  }
}
