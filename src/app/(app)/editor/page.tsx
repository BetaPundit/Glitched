'use client'

import { useState, useCallback, useRef } from 'react'
import { Undo2, Redo2, Download, RotateCcw, SplitSquareHorizontal } from 'lucide-react'
import { EditorCanvas } from '@/components/editor/EditorCanvas'
import { EffectPanel } from '@/components/editor/EffectPanel'
import { PresetGallery } from '@/components/editor/PresetGallery'
import { UploadZone } from '@/components/editor/UploadZone'
import { ExportModal } from '@/components/editor/ExportModal'
import { CompareSlider } from '@/components/editor/CompareSlider'
import { useEditorStore } from '@/lib/stores/editorStore'
import { useKeyboardShortcuts } from '@/lib/hooks/useKeyboardShortcuts'
import type { CanvasEngine } from '@/lib/canvas/engine'

export default function EditorPage() {
  const {
    sourceFile, sourceUrl,
    setSourceFile, setSourceUrl,
    undo, redo, reset,
    past, future,
    layers,
  } = useEditorStore()
  const [showExport, setShowExport] = useState(false)
  const [showCompare, setShowCompare] = useState(false)
  const [getEngine, setGetEngine] = useState<() => CanvasEngine | null>(() => () => null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useKeyboardShortcuts()

  const hasImage = !!sourceFile || !!sourceUrl
  const originalUrl = sourceFile ? URL.createObjectURL(sourceFile) : sourceUrl

  const handleEngineReady = useCallback((engineGetter: () => CanvasEngine | null) => {
    setGetEngine(() => engineGetter)
  }, [])

  return (
    <div className="flex flex-col h-screen bg-stone-100">
      {/* Toolbar */}
      <header className="flex items-center gap-2 px-4 py-2.5 bg-white border-b border-stone-200 shrink-0">
        <a href="/" className="font-black text-xl tracking-tight mr-2 text-stone-900">
          glitchd
        </a>

        <div className="h-5 w-px bg-stone-200 mx-1" />

        {hasImage && (
          <>
            <button
              onClick={() => { setSourceFile(null); setSourceUrl(null); reset(); setShowCompare(false) }}
              className="flex items-center gap-1.5 text-xs font-medium text-stone-500 hover:text-stone-800 px-2 py-1.5 rounded-lg hover:bg-stone-100 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" /> New
            </button>
            <button
              disabled={past.length === 0}
              onClick={undo}
              className="p-1.5 rounded-lg hover:bg-stone-100 text-stone-500 hover:text-stone-800
                         disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              title="Undo (⌘Z)"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button
              disabled={future.length === 0}
              onClick={redo}
              className="p-1.5 rounded-lg hover:bg-stone-100 text-stone-500 hover:text-stone-800
                         disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              title="Redo (⌘⇧Z)"
            >
              <Redo2 className="w-4 h-4" />
            </button>
            {layers.length > 0 && (
              <button
                onClick={() => setShowCompare((v) => !v)}
                className={`flex items-center gap-1.5 text-xs font-medium px-2 py-1.5 rounded-lg transition-colors
                  ${showCompare
                    ? 'bg-stone-900 text-white'
                    : 'text-stone-500 hover:text-stone-800 hover:bg-stone-100'
                  }`}
                title="Before/After compare"
              >
                <SplitSquareHorizontal className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Compare</span>
              </button>
            )}
          </>
        )}

        <div className="flex-1" />

        {hasImage && (
          <button
            onClick={() => setShowExport(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-stone-900 text-white
                       text-sm font-semibold hover:bg-stone-700 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Export
          </button>
        )}
      </header>

      {/* Body */}
      <div className="flex flex-1 overflow-hidden">
        {!hasImage ? (
          <div className="flex-1 flex items-center justify-center">
            <UploadZone
              onFile={(file) => setSourceFile(file)}
              onSampleUrl={(url) => setSourceUrl(url)}
            />
          </div>
        ) : (
          <>
            {/* Canvas area */}
            <div className="flex-1 p-4 overflow-hidden relative">
              <EditorCanvas onEngineReady={handleEngineReady} />
              {showCompare && originalUrl && (
                <div className="absolute inset-4 rounded-xl overflow-hidden">
                  <CompareSlider
                    originalUrl={originalUrl}
                    previewCanvasRef={canvasRef}
                  />
                </div>
              )}
            </div>

            {/* Right panel */}
            <div className="flex flex-col w-72 shrink-0 border-l border-stone-200 bg-white overflow-hidden">
              <PresetGallery />
              <EffectPanel />
            </div>
          </>
        )}
      </div>

      {showExport && (
        <ExportModal getEngine={getEngine} onClose={() => setShowExport(false)} />
      )}
    </div>
  )
}
