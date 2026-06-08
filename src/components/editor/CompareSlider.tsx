'use client'

import { useRef, useState, useCallback, useEffect } from 'react'
import { SplitSquareHorizontal } from 'lucide-react'

interface CompareSliderProps {
  originalUrl: string
  previewCanvasRef: React.RefObject<HTMLCanvasElement | null>
}

export function CompareSlider({ originalUrl, previewCanvasRef }: CompareSliderProps) {
  const [active, setActive] = useState(false)
  const [position, setPosition] = useState(50) // percent
  const containerRef = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)

  const updatePosition = useCallback((clientX: number) => {
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return
    const pct = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100))
    setPosition(pct)
  }, [])

  const onMouseDown = useCallback((e: React.MouseEvent) => {
    dragging.current = true
    updatePosition(e.clientX)
  }, [updatePosition])

  useEffect(() => {
    const onMove = (e: MouseEvent | TouchEvent) => {
      if (!dragging.current) return
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX
      updatePosition(clientX)
    }
    const onUp = () => { dragging.current = false }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('touchmove', onMove)
    window.addEventListener('mouseup', onUp)
    window.addEventListener('touchend', onUp)
    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('touchmove', onMove)
      window.removeEventListener('mouseup', onUp)
      window.removeEventListener('touchend', onUp)
    }
  }, [updatePosition])

  if (!active) {
    return (
      <button
        onClick={() => setActive(true)}
        className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full
                   bg-white/80 backdrop-blur text-stone-600 hover:text-stone-900 border border-stone-200
                   shadow-sm transition-colors"
      >
        <SplitSquareHorizontal className="w-3.5 h-3.5" />
        Compare
      </button>
    )
  }

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full select-none cursor-col-resize"
      onMouseDown={onMouseDown}
      onTouchStart={(e) => { dragging.current = true; updatePosition(e.touches[0].clientX) }}
    >
      {/* Original image clipped to left side */}
      <div
        className="absolute inset-0 overflow-hidden pointer-events-none"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={originalUrl}
          alt="Original"
          className="w-full h-full object-contain"
        />
        <div className="absolute bottom-2 left-2 text-[10px] font-bold bg-black/50 text-white px-2 py-0.5 rounded-full">
          ORIGINAL
        </div>
      </div>

      {/* Drag handle */}
      <div
        className="absolute top-0 bottom-0 w-0.5 bg-white shadow-lg pointer-events-none"
        style={{ left: `${position}%` }}
      >
        <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full
                        bg-white shadow-xl flex items-center justify-center">
          <SplitSquareHorizontal className="w-4 h-4 text-stone-600" />
        </div>
      </div>

      <button
        onClick={() => setActive(false)}
        className="absolute top-2 right-2 text-[10px] font-bold bg-black/50 text-white
                   px-2 py-0.5 rounded-full hover:bg-black/70 transition-colors"
      >
        Exit Compare
      </button>
    </div>
  )
}
