import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { query } from '@/lib/db'
import { z } from 'zod'

const CreateAssetSchema = z.object({
  title: z.string().min(1).max(300),
  platform: z.string().min(1).max(100),
  type: z.enum(['System Prompt','Agent','Agent Loop','Tool Definition','Skill','Workflow','Hook','Plugin','Instruction','Rule']),
  content: z.string().min(10).max(100000),
  tags: z.array(z.string()).default([]),
  tier: z.number().int().min(1).max(3).default(1),
})

export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth()
    const { searchParams } = new URL(request.url)

    const q = searchParams.get('q') || ''
    const type = searchParams.get('type') || ''
    const tier = searchParams.get('tier') || ''
    const platform = searchParams.get('platform') || ''
    const sort = searchParams.get('sort') || 'newest'
    const page = Math.max(1, parseInt(searchParams.get('page') || '1'))
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '24')))
    const offset = (page - 1) * limit

    // Get user tier from DB
    let userTier = 1
    if (userId) {
      try {
        const rows = await query('SELECT subscription_tier FROM profiles WHERE id = $1', [userId])
        userTier = rows[0]?.subscription_tier || 1
      } catch {
        userTier = 1
      }
    }

    const conditions: string[] = ['is_approved = true', `tier <= ${userTier}`]
    const params: any[] = []
    let p = 1

    if (q) {
      conditions.push(`to_tsvector('english', title || ' ' || platform || ' ' || content) @@ websearch_to_tsquery('english', $${p})`)
      params.push(q); p++
    }
    if (type) { conditions.push(`type = $${p}`); params.push(type); p++ }
    if (tier) { conditions.push(`tier = $${p}`); params.push(parseInt(tier)); p++ }
    if (platform) { conditions.push(`platform ILIKE $${p}`); params.push(`%${platform}%`); p++ }

    const where = `WHERE ${conditions.join(' AND ')}`
    const orderMap: Record<string,string> = { popular:'saves DESC', likes:'likes DESC', az:'title ASC', newest:'created_at DESC' }
    const orderBy = orderMap[sort] || 'created_at DESC'

    const [rows, countRows, catalogRows] = await Promise.all([
      query(`SELECT * FROM assets ${where} ORDER BY ${orderBy} LIMIT ${limit} OFFSET ${offset}`, params),
      query(`SELECT COUNT(*) as total FROM assets ${where}`, params),
      query(`SELECT COUNT(*) as total FROM assets WHERE is_approved = true AND tier <= $1`, [userTier]),
    ])

    return NextResponse.json({
      success: true,
      data: rows,
      meta: {
        total: parseInt(String(countRows[0]?.total || '0')),
        catalogTotal: parseInt(String(catalogRows[0]?.total || '0')),
        page,
        limit,
      },
    })
  } catch (error: any) {
    console.error('GET /api/assets error:', error)
    return NextResponse.json({ success: false, error: 'Failed to load assets' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth()
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await request.json()
    const parsed = CreateAssetSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid input', details: parsed.error.flatten() }, { status: 400 })
    }
    const { title, platform, type, content, tags, tier } = parsed.data

    const profileRows = await query('SELECT full_name FROM profiles WHERE id = $1', [userId])
    const authorName = profileRows[0]?.full_name || 'Anonymous'

    const rarity = tier >= 3 ? 'Rare' : tier >= 2 ? 'Uncommon' : 'Common'
    const rows = await query(`
      INSERT INTO assets (title, platform, type, content, tags, tier, rarity, author_id, author_name, is_approved, vscode_installable)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,true,$10) RETURNING *
    `, [title, platform, type, content, tags, tier, rarity, userId, authorName, ['Agent','Instruction','Skill'].includes(type)])

    return NextResponse.json({ success: true, data: rows[0] }, { status: 201 })
  } catch (error: any) {
    console.error('POST /api/assets error:', error)
    return NextResponse.json({ success: false, error: 'Failed to create asset' }, { status: 500 })
  }
}
