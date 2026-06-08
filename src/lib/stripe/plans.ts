export const PLANS = {
  free: {
    id: 'free',
    name: 'Free',
    price: 0,
    maxExportPx: 1200,
    maxUploadsPerDay: 10,
    maxSavedPresets: 3,
    watermark: true,
    premiumEffects: false,
    premiumParams: false,
    serverExport: false,
    formats: ['image/png', 'image/jpeg'] as const,
  },
  pro: {
    id: 'pro',
    name: 'Pro',
    price: 9.99,
    priceId: process.env.NEXT_PUBLIC_STRIPE_PRO_PRICE_ID,
    maxExportPx: 8000,
    maxUploadsPerDay: Infinity,
    maxSavedPresets: Infinity,
    watermark: false,
    premiumEffects: true,
    premiumParams: true,
    serverExport: true,
    formats: ['image/png', 'image/jpeg', 'image/webp'] as const,
  },
} as const

export type PlanId = keyof typeof PLANS
