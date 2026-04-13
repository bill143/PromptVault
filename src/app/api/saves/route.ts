import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { query } from '@/lib/db'

// GET /api/saves - fetch all saved assets for current user
export async function GET() {
  try {
    const { userId } = await auth()
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const rows = await query(`
      SELECT a.* FROM assets a
      INNER JOIN saves s ON s.asset_id = a.id
      WHERE s.user_id = $1
      ORDER BY s.created_at DESC
    `, [userId])

    return NextResponse.json({ success: true, data: rows })
  } catch (error: any) {
    console.error('GET /api/saves error:', error)
    return NextResponse.json({ error: 'Failed to load saved assets' }, { status: 500 })
  }
}

// POST /api/saves - save an asset
export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth()
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { assetId } = await request.json()
    if (!assetId) return NextResponse.json({ error: 'assetId required' }, { status: 400 })

    await query(`
      INSERT INTO saves (user_id, asset_id)
      VALUES ($1, $2)
      ON CONFLICT (user_id, asset_id) DO NOTHING
    `, [userId, assetId])

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('POST /api/saves error:', error)
    return NextResponse.json({ error: 'Failed to save asset' }, { status: 500 })
  }
}

// DELETE /api/saves - unsave an asset
export async function DELETE(request: NextRequest) {
  try {
    const { userId } = await auth()
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { assetId } = await request.json()
    if (!assetId) return NextResponse.json({ error: 'assetId required' }, { status: 400 })

    await query('DELETE FROM saves WHERE user_id = $1 AND asset_id = $2', [userId, assetId])

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('DELETE /api/saves error:', error)
    return NextResponse.json({ error: 'Failed to unsave asset' }, { status: 500 })
  }
}
