export const dynamic = 'force-dynamic'

import { notFound } from 'next/navigation'
import Link from 'next/link'
import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { ArrowRight, Download } from 'lucide-react'

interface Props {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const supabase = await createClient()
  const { data } = await supabase.from('shares').select('result_image_url').eq('id', id).single()

  return {
    title: 'Check out this Glitchd creation',
    description: 'Made with Glitchd — free pixel stretch & glitch effects',
    openGraph: {
      images: data?.result_image_url ? [data.result_image_url] : [],
      type: 'website',
    },
    twitter: { card: 'summary_large_image' },
  }
}

export default async function SharePage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()
  const { data: share } = await supabase
    .from('shares')
    .select('id, result_image_url, layers_json, created_at')
    .eq('id', id)
    .eq('is_public', true)
    .single()

  if (!share) notFound()

  // Increment view count (fire and forget)
  supabase.from('shares').update({ view_count: supabase.rpc('increment_view', { share_id: id }) }).eq('id', id)

  return (
    <div className="min-h-screen bg-[#F5F0E8] flex flex-col">
      <nav className="flex items-center justify-between px-6 py-4 max-w-4xl mx-auto w-full">
        <Link href="/" className="font-black text-2xl tracking-tight text-stone-900">glitchd</Link>
        <Link
          href="/editor"
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-stone-900 text-white text-sm font-semibold hover:bg-stone-700 transition-colors"
        >
          Make your own <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </nav>

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-8 max-w-4xl mx-auto w-full">
        {/* Result image */}
        <div className="w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl bg-stone-900 mb-8">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={share.result_image_url}
            alt="Glitchd creation"
            className="w-full h-auto object-contain"
          />
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 items-center mb-8">
          <a
            href={share.result_image_url}
            download="glitchd-creation.jpg"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-stone-800 text-white font-semibold text-sm hover:bg-stone-600 transition-colors"
          >
            <Download className="w-4 h-4" /> Download
          </a>
          <Link
            href={`/editor?preset=${encodeURIComponent(JSON.stringify(share.layers_json))}`}
            className="flex items-center gap-2 px-6 py-3 rounded-xl border-2 border-stone-900 text-stone-900 font-semibold text-sm hover:bg-stone-900 hover:text-white transition-colors"
          >
            <ArrowRight className="w-4 h-4" /> Remix this effect
          </Link>
        </div>

        {/* CTA */}
        <div className="text-center">
          <p className="text-stone-500 text-sm mb-3">Create your own pixel stretch effects — free</p>
          <Link
            href="/editor"
            className="inline-flex items-center gap-2 px-8 py-3 rounded-2xl bg-[#E85D04] text-white font-bold hover:bg-[#d04e00] transition-colors"
          >
            Try Glitchd free <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </main>
    </div>
  )
}
