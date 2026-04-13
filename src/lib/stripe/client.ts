import Stripe from 'stripe'
import type { SubscriptionTier } from '@/types'

// Lazy init to avoid build-time instantiation errors
function getStripe() {
  return new Stripe(process.env.STRIPE_SECRET_KEY || 'placeholder', {
    apiVersion: '2026-03-25.dahlia',
  })
}

export const stripe = new Proxy({} as Stripe, {
  get(_, prop) {
    return (getStripe() as any)[prop]
  }
})

export const STRIPE_PRODUCTS: Record<number, { priceId: string; name: string; price: number }> = {
  2: { priceId: process.env.STRIPE_PRICE_PRO || '', name: 'Pro', price: 19 },
  3: { priceId: process.env.STRIPE_PRICE_ELITE || '', name: 'Elite', price: 49 },
}

export async function createCheckoutSession(
  customerId: string,
  tier: SubscriptionTier,
  userId: string
): Promise<string> {
  const s = getStripe()
  const product = STRIPE_PRODUCTS[tier]
  if (!product) throw new Error('Invalid tier')
  const session = await s.checkout.sessions.create({
    customer: customerId,
    payment_method_types: ['card'],
    line_items: [{ price: product.priceId, quantity: 1 }],
    mode: 'subscription',
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/settings?success=true`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/settings?cancelled=true`,
    metadata: { userId, tier: String(tier) },
  })
  return session.url!
}

export async function createOrGetCustomer(email: string, name: string): Promise<string> {
  const s = getStripe()
  const existing = await s.customers.list({ email, limit: 1 })
  if (existing.data.length > 0) return existing.data[0].id
  const customer = await s.customers.create({ email, name })
  return customer.id
}

export async function cancelSubscription(subscriptionId: string): Promise<void> {
  const s = getStripe()
  await s.subscriptions.cancel(subscriptionId)
}

export function getTierFromPriceId(priceId: string): SubscriptionTier {
  if (priceId === process.env.STRIPE_PRICE_ELITE) return 3
  if (priceId === process.env.STRIPE_PRICE_PRO) return 2
  return 1
}
