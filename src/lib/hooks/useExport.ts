'use client'

import { useCallback, useState } from 'react'
import { useEditorStore } from '@/lib/stores/editorStore'
import { useUserStore } from '@/lib/stores/userStore'
import type { CanvasEngine } from '@/lib/canvas/engine'

export type ExportFormat = 'image/png' | 'image/jpeg' | 'image/webp'

export function useExport(getEngine: () => CanvasEngine | null) {
  const [isExporting, setIsExporting] = useState(false)
  const layers = useEditorStore((s) => s.layers)
  const isPro = useUserStore((s) => s.isPro())

  const exportImage = useCallback(
    async (format: ExportFormat = 'image/png', quality = 0.92) => {
      const engine = getEngine()
      if (!engine) return

      setIsExporting(true)
      try {
        const maxDim = isPro ? 8000 : 1200
        const watermark = !isPro
        const blob = await engine.exportToBlob(layers, maxDim, format, quality, watermark)

        const ext = format === 'image/png' ? 'png' : format === 'image/webp' ? 'webp' : 'jpg'
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `glitchd-export.${ext}`
        a.click()
        URL.revokeObjectURL(url)
      } finally {
        setIsExporting(false)
      }
    },
    [layers, isPro, getEngine]
  )

  return { exportImage, isExporting, isPro }
}
