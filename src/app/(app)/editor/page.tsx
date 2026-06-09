'use client'

import { useState, useCallback, useRef } from 'react'
import { Undo2, Redo2, Download, RotateCcw, SplitSquareHorizontal, Sliders, LayoutGrid } from 'lucide-react'
import { EditorCanvas } from '@/components/editor/EditorCanvas'
import { EffectPanel } from '@/components/editor/EffectPanel'
import { PresetGallery } from '@/components/editor/PresetGallery'
import { UploadZone } from '@/components/editor/UploadZone'
import { ExportModal } from '@/components/editor/ExportModal'
import { CompareSlider } from '@/components/editor/CompareSlider'
import { useEditorStore } from '@/lib/stores/editorStore'
import { useKeyboardShortcuts } from '@/lib/hooks/useKeyboardShortcuts'
import type { CanvasEngine } from '@/lib/canvas/engine'

type MobileTab = 'presets' | 'effects'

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
  const [mobileTab, setMobileTab] = useState<MobileTab>('presets')
  const [getEngine, setGetEngine] = useState<() => CanvasEngine | null>(() => () => null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useKeyboardShortcuts()

  const hasImage = !!sourceFile || !!sourceUrl
  const originalUrl = sourceFile ? URL.createObjectURL(sourceFile) : sourceUrl

  const handleEngineReady = useCallback((engineGetter: () => CanvasEngine | null) => {
    setGetEngine(() => engineGetter)
  }, [])

  return (
    <div className="flex flex-col h-[100dvh] bg-stone-100 overflow-hidden">
      {/* Toolbar */}
      <header className="flex items-center gap-1.5 px-3 py-2 bg-white border-b border-stone-200 shrink-0">
        <a href="/" className="font-black text-xl tracking-tight mr-1 text-stone-900">
          glitchd
        </a>

        <div className="h-5 w-px bg-stone-200 mx-0.5" />

        {hasImage && (
          <>
            <button
              onClick={() => { setSourceFile(null); setSourceUrl(null); reset(); setShowCompare(false) }}
              className="p-1.5 rounded-lg hover:bg-stone-100 text-stone-500 hover:text-stone-800 transition-colors"
              title="New image"
            >
              <RotateCcw className="w-4 h-4" />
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
                className={`p-1.5 rounded-lg transition-colors hidden sm:block
                  ${showCompare
                    ? 'bg-stone-900 text-white'
                    : 'text-stone-500 hover:text-stone-800 hover:bg-stone-100'
                  }`}
                title="Before/After compare"
              >
                <SplitSquareHorizontal className="w-4 h-4" />
              </button>
            )}
          </>
        )}

        <div className="flex-1" />

        {hasImage && (
          <button
            onClick={() => setShowExport(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-900 text-white
                       text-sm font-semibold hover:bg-stone-700 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export</span>
          </button>
        )}
      </header>

      {/* Body */}
      {!hasImage ? (
        /* Upload screen */
        <div className="flex-1 flex items-center justify-center p-4">
          <UploadZone
            onFile={(file) => setSourceFile(file)}
            onSampleUrl={(url) => setSourceUrl(url)}
          />
        </div>
      ) : (
        <>
          {/* ── DESKTOP layout (md+): side-by-side ── */}
          <div className="hidden md:flex flex-1 overflow-hidden">
            <div className="flex-1 p-4 overflow-hidden relative">
              <EditorCanvas onEngineReady={handleEngineReady} />
              {showCompare && originalUrl && (
                <div className="absolute inset-4 rounded-xl overflow-hidden">
                  <CompareSlider originalUrl={originalUrl} previewCanvasRef={canvasRef} />
                </div>
              )}
            </div>
            <div className="flex flex-col w-72 shrink-0 border-l border-stone-200 bg-white overflow-hidden">
              <PresetGallery />
              <EffectPanel />
            </div>
          </div>

          {/* ── MOBILE layout (<md): canvas top, bottom sheet ── */}
          <div className="flex md:hidden flex-col flex-1 overflow-hidden">
            {/* Canvas — takes remaining space above bottom panel */}
            <div className="flex-1 p-2 overflow-hidden relative min-h-0">
              <EditorCanvas onEngineReady={handleEngineReady} />
            </div>

            {/* Bottom panel */}
            <div className="flex flex-col bg-white border-t border-stone-200 shrink-0" style={{ height: '48vh' }}>
              {/* Tab bar */}
              <div className="flex border-b border-stone-100 shrink-0">
                <button
                  onClick={() => setMobileTab('presets')}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-3 text-xs font-semibold transition-colors
                    ${mobileTab === 'presets'
                      ? 'text-stone-900 border-b-2 border-stone-900'
                      : 'text-stone-400'
                    }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  Presets
                </button>
                <button
                  onClick={() => setMobileTab('effects')}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-3 text-xs font-semibold transition-colors
                    ${mobileTab === 'effects'
                      ? 'text-stone-900 border-b-2 border-stone-900'
                      : 'text-stone-400'
                    }`}
                >
                  <Sliders className="w-3.5 h-3.5" />
                  Effects
                  {layers.length > 0 && (
                    <span className="w-4 h-4 rounded-full bg-stone-900 text-white text-[9px] flex items-center justify-center">
                      {layers.length}
                    </span>
                  )}
                </button>
              </div>

              {/* Tab content */}
              <div className="flex-1 overflow-y-auto overscroll-contain">
                {mobileTab === 'presets' ? (
                  <PresetGallery scrollable />
                ) : (
                  <EffectPanel />
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {showExport && (
        <ExportModal getEngine={getEngine} onClose={() => setShowExport(false)} />
      )}
    </div>
  )
}
