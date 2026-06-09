'use client'

import { useRef, useEffect } from 'react'
import { useEditorStore } from '@/lib/stores/editorStore'
import { useCanvasEngine } from '@/lib/hooks/useCanvasEngine'

interface EditorCanvasProps {
  onEngineReady?: (getEngine: () => import('@/lib/canvas/engine').CanvasEngine | null) => void
}

export function EditorCanvas({ onEngineReady }: EditorCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { loadFile, loadUrl, getEngine } = useCanvasEngine(canvasRef)
  const sourceFile = useEditorStore((s) => s.sourceFile)
  const sourceUrl = useEditorStore((s) => s.sourceUrl)
  const layers = useEditorStore((s) => s.layers)

  useEffect(() => {
    onEngineReady?.(getEngine)
  }, [getEngine, onEngineReady])

  useEffect(() => {
    if (sourceFile) loadFile(sourceFile)
  }, [sourceFile, loadFile])

  useEffect(() => {
    if (sourceUrl) loadUrl(sourceUrl)
  }, [sourceUrl, loadUrl])

  const hasImage = !!sourceFile || !!sourceUrl

  if (!hasImage) return null

  return (
    <div className="relative w-full h-full flex items-center justify-center bg-stone-900 rounded-xl overflow-hidden">
      <canvas
        ref={canvasRef}
        className="max-w-full max-h-full object-contain"
        style={{ imageRendering: layers.length > 0 ? 'auto' : 'pixelated' }}
      />
      {layers.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <p className="text-stone-500 text-sm font-medium bg-stone-900/80 px-4 py-2 rounded-full">
            <span className="hidden md:inline">Add an effect from the panel →</span>
            <span className="md:hidden">Pick a preset or add an effect ↓</span>
          </p>
        </div>
      )}
    </div>
  )
}
