'use client'

import { useState, useCallback } from 'react'
import { Undo2, Redo2, Download, RotateCcw } from 'lucide-react'
import { EditorCanvas } from '@/components/editor/EditorCanvas'
import { EffectPanel } from '@/components/editor/EffectPanel'
import { UploadZone } from '@/components/editor/UploadZone'
import { ExportModal } from '@/components/editor/ExportModal'
import { useEditorStore } from '@/lib/stores/editorStore'
import type { CanvasEngine } from '@/lib/canvas/engine'

export default function EditorPage() {
  const { sourceFile, sourceUrl, setSourceFile, setSourceUrl, undo, redo, reset, past, future } =
    useEditorStore()
  const [showExport, setShowExport] = useState(false)
  const [getEngine, setGetEngine] = useState<() => CanvasEngine | null>(() => () => null)

  const hasImage = !!sourceFile || !!sourceUrl

  const handleEngineReady = useCallback((engineGetter: () => CanvasEngine | null) => {
    setGetEngine(() => engineGetter)
  }, [])

  return (
    <div className="flex flex-col h-screen bg-stone-100">
      {/* Toolbar */}
      <header className="flex items-center gap-3 px-4 py-3 bg-white border-b border-stone-200 shrink-0">
        <a href="/" className="font-black text-xl tracking-tight mr-2">glitchd</a>

        <div className="h-5 w-px bg-stone-200" />

        {hasImage && (
          <>
            <button
              onClick={() => { setSourceFile(null); setSourceUrl(null); reset() }}
              className="flex items-center gap-1.5 text-xs font-medium text-stone-500 hover:text-stone-800 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" /> New
            </button>
            <button
              disabled={past.length === 0}
              onClick={undo}
              className="p-1.5 rounded-lg hover:bg-stone-100 text-stone-500 hover:text-stone-800
                         disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              title="Undo (Cmd+Z)"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button
              disabled={future.length === 0}
              onClick={redo}
              className="p-1.5 rounded-lg hover:bg-stone-100 text-stone-500 hover:text-stone-800
                         disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              title="Redo (Cmd+Shift+Z)"
            >
              <Redo2 className="w-4 h-4" />
            </button>
          </>
        )}

        <div className="flex-1" />

        {hasImage && (
          <button
            onClick={() => setShowExport(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-stone-900 text-white
                       text-sm font-semibold hover:bg-stone-700 transition-colors"
          >
            <Download className="w-3.5 h-3.5" /> Export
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
            <div className="flex-1 p-4 overflow-hidden">
              <EditorCanvas onEngineReady={handleEngineReady} />
            </div>
            <EffectPanel />
          </>
        )}
      </div>

      {showExport && (
        <ExportModal getEngine={getEngine} onClose={() => setShowExport(false)} />
      )}
    </div>
  )
}
