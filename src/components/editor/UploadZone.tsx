'use client'

import { useCallback, useRef, useState } from 'react'
import { Upload, ImageIcon } from 'lucide-react'

interface UploadZoneProps {
  onFile: (file: File) => void
  onSampleUrl: (url: string) => void
}

const SAMPLES = [
  { label: 'Portrait', url: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=800&q=80' },
  { label: 'City',     url: 'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=800&q=80' },
  { label: 'Nature',   url: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=800&q=80' },
]

export function UploadZone({ onFile, onSampleUrl }: UploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)

  const handleFiles = useCallback((files: FileList | null) => {
    if (!files || files.length === 0) return
    const file = files[0]
    if (!file.type.startsWith('image/')) return
    if (file.size > 10 * 1024 * 1024) {
      alert('Image must be under 10MB on the free plan.')
      return
    }
    onFile(file)
  }, [onFile])

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragging(false)
    handleFiles(e.dataTransfer.files)
  }, [handleFiles])

  return (
    <div className="flex flex-col items-center gap-6 p-8">
      <div
        onClick={() => inputRef.current?.click()}
        onDrop={onDrop}
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        className={`
          w-full max-w-lg aspect-video rounded-2xl border-2 border-dashed cursor-pointer
          flex flex-col items-center justify-center gap-3 transition-all select-none
          ${dragging
            ? 'border-[var(--neon-accent)] bg-[var(--neon-accent)]/5 scale-[1.02]'
            : 'border-stone-300 hover:border-stone-400 bg-stone-50 hover:bg-stone-100'
          }
        `}
      >
        <div className="w-12 h-12 rounded-xl bg-mustard/20 flex items-center justify-center">
          <Upload className="w-5 h-5 text-mustard-700" />
        </div>
        <div className="text-center">
          <p className="font-semibold text-stone-700">Drop your image here</p>
          <p className="text-sm text-stone-400 mt-0.5">PNG, JPG, WebP — up to 10MB</p>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>

      <div className="flex items-center gap-3">
        <span className="text-sm text-stone-400">or try a sample</span>
        <div className="flex gap-2">
          {SAMPLES.map((s) => (
            <button
              key={s.label}
              onClick={() => onSampleUrl(s.url)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium
                         bg-stone-100 hover:bg-stone-200 text-stone-600 transition-colors border border-stone-200"
            >
              <ImageIcon className="w-3 h-3" />
              {s.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
