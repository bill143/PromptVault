import { NextRequest, NextResponse } from 'next/server'
import { auth, currentUser } from '@clerk/nextjs/server'
import { query } from '@/lib/db'

export async function POST(request: NextRequest) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = await currentUser()
  const { industries } = await request.json()

  await query(`
    INSERT INTO profiles (id, email, full_name, avatar_url, industries, onboarding_complete)
    VALUES ($1, $2, $3, $4, $5, true)
    ON CONFLICT (id) DO UPDATE SET
      industries = $5,
      onboarding_complete = true,
      updated_at = NOW()
  `, [
    userId,
    user?.emailAddresses[0]?.emailAddress || '',
    user?.fullName || '',
    user?.imageUrl || '',
    industries,
  ])

  return NextResponse.json({ success: true })
}

export async function GET() {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const rows = await query('SELECT * FROM profiles WHERE id = $1', [userId])
  return NextResponse.json({ data: rows[0] || null })
}
