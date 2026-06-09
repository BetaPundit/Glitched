'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export const dynamic = 'force-dynamic'

export default function SignupPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const router = useRouter()

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    const supabase = createClient()
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${window.location.origin}/editor` },
    })
    if (error) { setError(error.message); setLoading(false) }
    else setDone(true)
  }

  if (done) {
    return (
      <div className="min-h-screen bg-[#F5F0E8] flex items-center justify-center p-4">
        <div className="text-center max-w-sm">
          <div className="text-4xl mb-4">📬</div>
          <h2 className="text-xl font-bold text-stone-900 mb-2">Check your inbox</h2>
          <p className="text-stone-500 text-sm">
            We sent a confirmation link to <strong>{email}</strong>.
            Click it to activate your account.
          </p>
          <Link href="/editor" className="inline-block mt-6 text-sm font-semibold text-stone-700 underline">
            Continue to editor →
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F5F0E8] flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <Link href="/" className="font-black text-3xl tracking-tight text-stone-900">glitchd</Link>
          <p className="text-stone-500 mt-2 text-sm">Create your free account</p>
        </div>

        <form onSubmit={onSubmit} className="bg-white rounded-2xl border border-stone-200 shadow-sm p-6 flex flex-col gap-4">
          {error && (
            <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-stone-500 mb-1.5 uppercase tracking-wider">
              Email
            </label>
            <input
              type="email" required value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-stone-200 text-sm
                         focus:outline-none focus:border-stone-400 bg-white"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-500 mb-1.5 uppercase tracking-wider">
              Password
            </label>
            <input
              type="password" required minLength={8} value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-stone-200 text-sm
                         focus:outline-none focus:border-stone-400 bg-white"
              placeholder="At least 8 characters"
            />
          </div>

          <button
            type="submit" disabled={loading}
            className="w-full py-3 rounded-xl bg-stone-900 text-white font-semibold text-sm
                       hover:bg-stone-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed mt-1"
          >
            {loading ? 'Creating account…' : 'Create free account'}
          </button>

          <p className="text-xs text-stone-400 text-center">
            5 free exports/month · No credit card required
          </p>
        </form>

        <p className="text-center text-sm text-stone-500 mt-4">
          Already have an account?{' '}
          <Link href="/login" className="font-semibold text-stone-800 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
