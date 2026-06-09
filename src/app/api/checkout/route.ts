export const runtime = 'nodejs'

import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { createClient } from '@/lib/supabase/server'

export async function GET(req: NextRequest) {
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2026-05-27.dahlia' })
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.redirect(new URL('/login?next=/pricing', req.url))
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://glitchd.app'

  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    payment_method_types: ['card'],
    line_items: [{ price: process.env.NEXT_PUBLIC_STRIPE_PRO_PRICE_ID, quantity: 1 }],
    success_url: `${appUrl}/editor?upgraded=true`,
    cancel_url: `${appUrl}/pricing`,
    customer_email: user.email,
    metadata: { userId: user.id },
    subscription_data: { trial_period_days: 7 },
  })

  return NextResponse.redirect(session.url!, 303)
}
