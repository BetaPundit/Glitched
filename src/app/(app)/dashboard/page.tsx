export const dynamic = 'force-dynamic'

import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { ArrowRight, ImageIcon, Crown } from 'lucide-react'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('plan, plan_expires_at')
    .eq('id', user.id)
    .single()

  const { data: shares } = await supabase
    .from('shares')
    .select('id, result_image_url, created_at, view_count')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(20)

  const isPro = profile?.plan === 'pro' &&
    (!profile.plan_expires_at || new Date(profile.plan_expires_at) > new Date())

  return (
    <div className="min-h-screen bg-[#F5F0E8]">
      <nav className="flex items-center justify-between px-6 py-4 max-w-5xl mx-auto border-b border-stone-200">
        <Link href="/" className="font-black text-2xl tracking-tight text-stone-900">glitchd</Link>
        <div className="flex items-center gap-3">
          {isPro && (
            <span className="flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full bg-amber-100 text-amber-700">
              <Crown className="w-3 h-3" /> Pro
            </span>
          )}
          <Link
            href="/editor"
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-stone-900 text-white text-sm font-semibold hover:bg-stone-700 transition-colors"
          >
            Editor <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-black text-stone-900">Your creations</h1>
            <p className="text-stone-500 text-sm mt-1">{user.email}</p>
          </div>
          {!isPro && (
            <Link
              href="/pricing"
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#E85D04] text-white text-sm font-semibold hover:bg-[#d04e00] transition-colors"
            >
              <Crown className="w-4 h-4" /> Upgrade to Pro
            </Link>
          )}
        </div>

        {!shares || shares.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-16 h-16 rounded-2xl bg-stone-200 flex items-center justify-center mx-auto mb-4">
              <ImageIcon className="w-7 h-7 text-stone-400" />
            </div>
            <h3 className="font-semibold text-stone-700 mb-2">No creations yet</h3>
            <p className="text-stone-400 text-sm mb-6">Go glitch something and share it!</p>
            <Link
              href="/editor"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-stone-900 text-white font-semibold text-sm hover:bg-stone-700 transition-colors"
            >
              Open Editor <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {shares.map((s) => (
              <Link
                key={s.id}
                href={`/share/${s.id}`}
                className="group rounded-2xl overflow-hidden bg-stone-900 shadow-sm hover:shadow-md transition-shadow"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={s.result_image_url}
                  alt="Creation"
                  className="w-full aspect-square object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="px-3 py-2">
                  <p className="text-xs text-stone-400">
                    {new Date(s.created_at).toLocaleDateString()}
                    {s.view_count > 0 && ` · ${s.view_count} views`}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
