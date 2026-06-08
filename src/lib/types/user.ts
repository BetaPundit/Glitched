export type Plan = 'free' | 'pro'

export interface UserProfile {
  id: string
  email: string
  plan: Plan
  planExpiresAt: string | null
  stripeCustomerId: string | null
  stripeSubscriptionId: string | null
  createdAt: string
}
