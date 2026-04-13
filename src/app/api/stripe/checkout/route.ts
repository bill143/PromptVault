import { NextRequest, NextResponse } from 'next/server'
import { auth, currentUser } from '@clerk/nextjs/server'
import { query } from '@/lib/db'
import { createCheckoutSession, createOrGetCustomer } from '@/lib/stripe/client'
import type { SubscriptionTier } from '@/types'

export async function POST(request: NextRequest) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { tier } = await request.json()
  if (!tier || ![2, 3].includes(tier)) return NextResponse.json({ error: 'Invalid tier' }, { status: 400 })

  const user = await currentUser()
  const profileRows = await query('SELECT stripe_customer_id, full_name FROM profiles WHERE id = $1', [userId])
  const profile = profileRows[0]

  let customerId = profile?.stripe_customer_id
  if (!customerId) {
    customerId = await createOrGetCustomer(
      user?.emailAddresses[0]?.emailAddress || '',
      user?.fullName || ''
    )
    await query('UPDATE profiles SET stripe_customer_id = $1 WHERE id = $2', [customerId, userId])
  }

  try {
    const url = await createCheckoutSession(customerId, tier as SubscriptionTier, userId)
    return NextResponse.json({ url })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
