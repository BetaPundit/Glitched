export const dynamic = 'force-dynamic'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = {
  title: 'Gallery — Glitchd',
  description: 'Community pixel stretch creations made with Glitchd.',
}


export default async function GalleryPage() {
  const supabase = await createClient()
  const { data: shares } = await supabase
    .from('shares')
    .select('id, result_image_url, created_at')
    .eq('is_public', true)
    .order('created_at', { ascending: false })
    .limit(48)

  return (
    <div className="min-h-screen bg-[#F5F0E8]">
      <nav className="flex items-center justify-between px-6 py-4 max-w-6xl mx-auto border-b border-stone-200">
        <Link href="/" className="font-black text-2xl tracking-tight text-stone-900">glitchd</Link>
        <Link
          href="/editor"
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-stone-900 text-white text-sm font-semibold hover:bg-stone-700 transition-colors"
        >
          Make yours <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </nav>

      <main className="max-w-6xl mx-auto px-6 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-black text-stone-900 mb-3 tracking-tight">Community Gallery</h1>
          <p className="text-stone-500">Pixel stretch creations from the Glitchd community</p>
        </div>

        {!shares || shares.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-stone-400 mb-6">No creations yet — be the first!</p>
            <Link
              href="/editor"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-stone-900 text-white font-semibold hover:bg-stone-700 transition-colors"
            >
              Open Editor <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="columns-2 sm:columns-3 md:columns-4 gap-3 space-y-3">
            {shares.map((s) => (
              <Link
                key={s.id}
                href={`/share/${s.id}`}
                className="block rounded-2xl overflow-hidden bg-stone-900 shadow hover:shadow-lg transition-shadow break-inside-avoid"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={s.result_image_url}
                  alt="Community creation"
                  className="w-full h-auto hover:scale-[1.02] transition-transform duration-300"
                  loading="lazy"
                />
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
