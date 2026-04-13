import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe/client'
import { query } from '@/lib/db'

export async function POST(request: NextRequest) {
  const body = await request.text()
  const sig = request.headers.get('stripe-signature')!

  let event: any
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch (err: any) {
    return NextResponse.json({ error: `Webhook error: ${err.message}` }, { status: 400 })
  }

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object
      const userId = session.metadata?.userId
      const tier = parseInt(session.metadata?.tier || '2')
      if (userId) {
        await query(
          'UPDATE profiles SET subscription_tier = $1, stripe_subscription_id = $2 WHERE id = $3',
          [tier, session.subscription, userId]
        )
      }
      break
    }
    case 'customer.subscription.deleted': {
      const sub = event.data.object
      await query(
        'UPDATE profiles SET subscription_tier = 1, stripe_subscription_id = NULL WHERE stripe_subscription_id = $1',
        [sub.id]
      )
      break
    }
    case 'invoice.payment_failed': {
      const invoice = event.data.object
      await query(
        'UPDATE profiles SET subscription_tier = 1 WHERE stripe_customer_id = $1',
        [invoice.customer]
      )
      break
    }
  }

  return NextResponse.json({ received: true })
}
