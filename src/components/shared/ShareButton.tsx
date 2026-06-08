'use client'

import { useState } from 'react'
import { Share2, Copy, Check, Loader2 } from 'lucide-react'
import { useShare } from '@/lib/hooks/useShare'
import type { CanvasEngine } from '@/lib/canvas/engine'

interface ShareButtonProps {
  getEngine: () => CanvasEngine | null
}

export function ShareButton({ getEngine }: ShareButtonProps) {
  const { share, isSharing } = useShare(getEngine)
  const [copied, setCopied] = useState(false)
  const [url, setUrl] = useState<string | null>(null)

  const handleShare = async () => {
    const result = await share()
    if (result) setUrl(result)
  }

  const copyLink = async () => {
    if (!url) return
    await navigator.clipboard.writeText(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (url) {
    return (
      <button
        onClick={copyLink}
        className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg
                   bg-green-50 text-green-700 border border-green-200 hover:bg-green-100 transition-colors"
      >
        {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
        {copied ? 'Copied!' : 'Copy link'}
      </button>
    )
  }

  return (
    <button
      onClick={handleShare}
      disabled={isSharing}
      className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg
                 text-stone-600 hover:text-stone-900 border border-stone-200 hover:border-stone-300
                 bg-white hover:bg-stone-50 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
    >
      {isSharing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Share2 className="w-3.5 h-3.5" />}
      {isSharing ? 'Sharing…' : 'Share'}
    </button>
  )
}
