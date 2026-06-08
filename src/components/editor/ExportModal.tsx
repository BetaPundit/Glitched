'use client'

import { useState } from 'react'
import { Download, X, Lock } from 'lucide-react'
import { useExport, type ExportFormat } from '@/lib/hooks/useExport'
import type { CanvasEngine } from '@/lib/canvas/engine'

interface ExportModalProps {
  getEngine: () => CanvasEngine | null
  onClose: () => void
}

const FREE_FORMATS: { label: string; value: ExportFormat }[] = [
  { label: 'PNG', value: 'image/png' },
  { label: 'JPEG', value: 'image/jpeg' },
]

const PRO_FORMATS: { label: string; value: ExportFormat }[] = [
  { label: 'PNG', value: 'image/png' },
  { label: 'JPEG', value: 'image/jpeg' },
  { label: 'WebP', value: 'image/webp' },
]

export function ExportModal({ getEngine, onClose }: ExportModalProps) {
  const { exportImage, isExporting, isPro } = useExport(getEngine)
  const [format, setFormat] = useState<ExportFormat>('image/png')
  const [quality, setQuality] = useState(92)

  const formats = isPro ? PRO_FORMATS : FREE_FORMATS

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-stone-100">
          <h2 className="font-semibold text-stone-800">Export Image</h2>
          <button onClick={onClose} className="text-stone-400 hover:text-stone-600">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 flex flex-col gap-5">
          {/* Resolution info */}
          <div className="flex items-start gap-3 p-3 rounded-xl bg-stone-50">
            <div>
              <p className="text-sm font-medium text-stone-700">
                {isPro ? 'Up to 8K resolution' : 'Up to 1200px (max side)'}
              </p>
              <p className="text-xs text-stone-400 mt-0.5">
                {isPro
                  ? 'Full original resolution preserved'
                  : 'Upgrade to Pro for full resolution export'}
              </p>
            </div>
            {!isPro && (
              <span className="shrink-0 text-[10px] font-bold px-2 py-1 rounded bg-amber-100 text-amber-700">
                FREE
              </span>
            )}
          </div>

          {/* Format selector */}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-stone-400 block mb-2">
              Format
            </label>
            <div className="flex gap-2">
              {formats.map((f) => (
                <button
                  key={f.value}
                  onClick={() => setFormat(f.value)}
                  className={`flex-1 py-2 rounded-xl text-sm font-medium border transition-colors
                    ${format === f.value
                      ? 'bg-stone-900 text-white border-stone-900'
                      : 'bg-white text-stone-600 border-stone-200 hover:border-stone-300'}`}
                >
                  {f.label}
                </button>
              ))}
              {!isPro && (
                <button
                  disabled
                  className="flex-1 py-2 rounded-xl text-sm font-medium border border-stone-200
                             bg-stone-50 text-stone-300 flex items-center justify-center gap-1"
                >
                  <Lock className="w-3 h-3" /> WebP
                </button>
              )}
            </div>
          </div>

          {/* Quality slider (JPEG only) */}
          {format === 'image/jpeg' && (
            <div>
              <div className="flex justify-between mb-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                  Quality
                </label>
                <span className="text-xs font-mono text-stone-500">{quality}%</span>
              </div>
              <input
                type="range" min={60} max={100} step={1} value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="w-full"
              />
            </div>
          )}

          {!isPro && (
            <p className="text-xs text-stone-400 text-center">
              Free exports include a subtle watermark
            </p>
          )}

          <button
            onClick={() => exportImage(format, quality / 100).then(onClose)}
            disabled={isExporting}
            className="w-full py-3 rounded-xl bg-stone-900 text-white font-semibold text-sm
                       flex items-center justify-center gap-2 hover:bg-stone-700 transition-colors
                       disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isExporting ? (
              <span className="animate-spin border-2 border-white/30 border-t-white rounded-full w-4 h-4" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            {isExporting ? 'Exporting…' : 'Download'}
          </button>
        </div>
      </div>
    </div>
  )
}
