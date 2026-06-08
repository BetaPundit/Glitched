import Link from 'next/link'
import { Check, Zap } from 'lucide-react'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Pricing — Glitchd',
  description: 'Free to start. Upgrade to Pro for full resolution exports, premium effects, and no watermark.',
}

const FREE_FEATURES = [
  'All core effects (stretch, glitch, RGB split)',
  '1200px export resolution',
  '5 exports per month',
  'PNG & JPEG export',
  'Subtle watermark on exports',
  '3 saved presets',
]

const PRO_FEATURES = [
  'Everything in Free',
  'Up to 8K resolution export',
  '100 exports per month',
  'PNG, JPEG & WebP export',
  'No watermark',
  'Unlimited saved presets',
  'Premium effects (Pixel Sort, Full Glitch)',
  'All Pro preset presets unlocked',
  'Priority support',
]

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-[#F5F0E8]">
      <nav className="flex items-center justify-between px-6 py-4 max-w-5xl mx-auto">
        <Link href="/" className="font-black text-2xl tracking-tight text-stone-900">glitchd</Link>
        <Link href="/editor" className="text-sm font-medium text-stone-600 hover:text-stone-900">
          Open Editor →
        </Link>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-16 text-center">
        <h1 className="text-5xl font-black text-stone-900 mb-4 tracking-tight">Simple pricing</h1>
        <p className="text-stone-500 text-lg mb-16">Start free. Upgrade when you need more.</p>

        <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
          {/* Free */}
          <div className="bg-white rounded-3xl border border-stone-200 p-8 text-left shadow-sm">
            <div className="mb-6">
              <p className="text-xs font-bold uppercase tracking-widest text-stone-400 mb-2">Free</p>
              <div className="flex items-baseline gap-1">
                <span className="text-5xl font-black text-stone-900">$0</span>
                <span className="text-stone-400 text-sm">/forever</span>
              </div>
            </div>
            <ul className="flex flex-col gap-3 mb-8">
              {FREE_FEATURES.map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-sm text-stone-600">
                  <Check className="w-4 h-4 text-stone-400 shrink-0 mt-0.5" />
                  {f}
                </li>
              ))}
            </ul>
            <Link
              href="/editor"
              className="block w-full py-3 rounded-2xl border-2 border-stone-900 text-stone-900
                         font-bold text-sm text-center hover:bg-stone-900 hover:text-white transition-colors"
            >
              Get started free
            </Link>
          </div>

          {/* Pro */}
          <div className="bg-stone-900 rounded-3xl p-8 text-left shadow-xl relative overflow-hidden">
            <div className="absolute top-4 right-4">
              <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-full bg-[#E85D04] text-white">
                <Zap className="w-3 h-3" /> POPULAR
              </span>
            </div>
            <div className="mb-6">
              <p className="text-xs font-bold uppercase tracking-widest text-stone-400 mb-2">Pro</p>
              <div className="flex items-baseline gap-1">
                <span className="text-5xl font-black text-white">$9</span>
                <span className="text-stone-400 text-sm">/month</span>
              </div>
              <p className="text-xs text-stone-400 mt-1">or $79/year (save 34%)</p>
            </div>
            <ul className="flex flex-col gap-3 mb-8">
              {PRO_FEATURES.map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-sm text-stone-300">
                  <Check className="w-4 h-4 text-[#E85D04] shrink-0 mt-0.5" />
                  {f}
                </li>
              ))}
            </ul>
            <Link
              href="/api/checkout"
              className="block w-full py-3 rounded-2xl bg-[#E85D04] text-white
                         font-bold text-sm text-center hover:bg-[#d04e00] transition-colors"
            >
              Upgrade to Pro
            </Link>
            <p className="text-xs text-stone-500 text-center mt-3">Cancel anytime · 7-day free trial</p>
          </div>
        </div>

        {/* FAQ */}
        <div className="max-w-xl mx-auto mt-20 text-left">
          <h2 className="text-2xl font-black text-stone-900 mb-8 text-center">FAQ</h2>
          {[
            ['Is the free plan really free?', 'Yes — no credit card required, no time limit. You get 5 exports/month with all core effects.'],
            ['Can I cancel my Pro subscription?', 'Yes, anytime from your account settings. You keep Pro access until the end of your billing period.'],
            ['What image formats can I upload?', 'JPEG, PNG, and WebP up to 10MB (free) or 50MB (Pro).'],
            ['Does the free plan have a watermark?', 'Yes — a small "glitchd.app" text in the bottom corner. It\'s styled to look good. Pro removes it.'],
            ['Can I use Glitchd for commercial projects?', 'Absolutely. Pro license includes commercial use.'],
          ].map(([q, a]) => (
            <div key={q} className="border-b border-stone-200 py-5">
              <p className="font-semibold text-stone-800 mb-2">{q}</p>
              <p className="text-sm text-stone-500 leading-relaxed">{a}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}
