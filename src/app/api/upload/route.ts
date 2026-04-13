import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { query } from '@/lib/db'

export async function POST(request: NextRequest) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const formData = await request.formData()
  const title = (formData.get('title') as string)?.trim()
  const platform = (formData.get('platform') as string)?.trim() || 'Custom'
  const type = (formData.get('type') as string) || 'System Prompt'
  const content = (formData.get('content') as string)?.trim()
  const tags = JSON.parse((formData.get('tags') as string) || '[]')
  const tier = parseInt((formData.get('tier') as string) || '1')

  if (!title || !content) return NextResponse.json({ error: 'Title and content are required' }, { status: 400 })

  const profileRows = await query('SELECT full_name FROM profiles WHERE id = $1', [userId])
  const authorName = profileRows[0]?.full_name || 'Anonymous'

  const rows = await query(`
    INSERT INTO assets (title, platform, type, content, tags, tier, rarity, author_id, author_name, is_approved, vscode_installable)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,true,$10)
    RETURNING *
  `, [
    title, platform, type, content, tags, tier,
    tier >= 3 ? 'Rare' : tier >= 2 ? 'Uncommon' : 'Common',
    userId, authorName,
    ['Agent', 'Instruction', 'Skill'].includes(type),
  ])

  await query('UPDATE profiles SET uploads_count = uploads_count + 1 WHERE id = $1', [userId])

  return NextResponse.json({ success: true, data: rows[0] }, { status: 201 })
}
