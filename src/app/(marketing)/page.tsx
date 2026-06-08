import Link from 'next/link'
import { ArrowRight, Zap, Download, Layers } from 'lucide-react'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Glitchd — Viral pixel stretch effects for any photo',
  description:
    'Turn any photo into a viral pixel stretch aesthetic in seconds. No signup required. Free to start.',
  openGraph: {
    title: 'Glitchd — Pixel Stretch Effects',
    description: 'Turn any photo into a viral pixel stretch aesthetic in seconds.',
    type: 'website',
  },
}

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-[#F5F0E8]">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 max-w-6xl mx-auto">
        <span className="font-black text-2xl tracking-tight">glitchd</span>
        <div className="flex items-center gap-4">
          <Link href="/pricing" className="text-sm font-medium text-stone-600 hover:text-stone-900">
            Pricing
          </Link>
          <Link
            href="/editor"
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-stone-900 text-white text-sm font-semibold hover:bg-stone-700 transition-colors"
          >
            Try free <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-16 pb-24 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-100 border border-amber-200 text-amber-800 text-xs font-semibold mb-8">
          <Zap className="w-3 h-3" /> Trending on Instagram & TikTok
        </div>

        <h1 className="text-6xl md:text-7xl font-black tracking-tight text-stone-900 mb-6 leading-[1.05]">
          Pixel stretch.<br />
          <span className="text-[#E85D04]">Instantly.</span>
        </h1>

        <p className="text-xl text-stone-500 max-w-lg mx-auto mb-10">
          Turn any photo into a viral pixel stretch aesthetic in seconds.
          No Photoshop. No signup required.
        </p>

        <Link
          href="/editor"
          className="inline-flex items-center gap-3 px-8 py-4 rounded-2xl bg-stone-900 text-white
                     text-lg font-bold hover:bg-stone-700 transition-colors shadow-xl"
        >
          Start glitching free <ArrowRight className="w-5 h-5" />
        </Link>

        <p className="text-sm text-stone-400 mt-4">No credit card · No signup · 5 free exports/month</p>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-6 pb-24 grid md:grid-cols-3 gap-6">
        {[
          {
            icon: Layers,
            title: 'Layer effects',
            desc: 'Stack pixel stretch, RGB split, glitch, and pixel sort for unique looks.',
          },
          {
            icon: Zap,
            title: 'Real-time preview',
            desc: 'See your effect update instantly as you drag sliders — no waiting.',
          },
          {
            icon: Download,
            title: 'Download & share',
            desc: 'Export at up to 8K resolution (Pro) or 1200px free. No watermark on Pro.',
          },
        ].map(({ icon: Icon, title, desc }) => (
          <div key={title} className="p-6 rounded-2xl bg-white border border-stone-200 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-stone-100 flex items-center justify-center mb-4">
              <Icon className="w-5 h-5 text-stone-700" />
            </div>
            <h3 className="font-bold text-stone-800 mb-1">{title}</h3>
            <p className="text-sm text-stone-500">{desc}</p>
          </div>
        ))}
      </section>

      {/* CTA */}
      <section className="max-w-6xl mx-auto px-6 pb-24 text-center">
        <div className="bg-stone-900 rounded-3xl p-12">
          <h2 className="text-4xl font-black text-white mb-4">Ready to glitch?</h2>
          <p className="text-stone-400 mb-8">Join creators making viral content with Glitchd.</p>
          <Link
            href="/editor"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-[#E85D04] text-white
                       font-bold text-lg hover:bg-[#d04e00] transition-colors"
          >
            Open Editor <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="max-w-6xl mx-auto px-6 py-8 border-t border-stone-200 flex justify-between items-center text-sm text-stone-400">
        <span className="font-black text-stone-900">glitchd</span>
        <span>© {new Date().getFullYear()} Glitchd. All rights reserved.</span>
      </footer>
    </main>
  )
}
