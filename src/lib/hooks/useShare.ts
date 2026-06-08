'use client'

import { useState, useCallback } from 'react'
import { useEditorStore } from '@/lib/stores/editorStore'
import type { CanvasEngine } from '@/lib/canvas/engine'

export function useShare(getEngine: () => CanvasEngine | null) {
  const [isSharing, setIsSharing] = useState(false)
  const [shareUrl, setShareUrl] = useState<string | null>(null)
  const layers = useEditorStore((s) => s.layers)

  const share = useCallback(async () => {
    const engine = getEngine()
    if (!engine) return null

    setIsSharing(true)
    try {
      // Export at 1200px for share thumbnail
      const blob = await engine.exportToBlob(layers, 1200, 'image/jpeg', 0.88, false)
      const reader = new FileReader()
      const base64: string = await new Promise((resolve) => {
        reader.onloadend = () => resolve(reader.result as string)
        reader.readAsDataURL(blob)
      })

      const res = await fetch('/api/share', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: base64, layersJson: layers }),
      })

      if (!res.ok) throw new Error('Share failed')
      const { shareUrl: url } = await res.json()
      setShareUrl(url)
      return url as string
    } finally {
      setIsSharing(false)
    }
  }, [layers, getEngine])

  return { share, isSharing, shareUrl }
}
