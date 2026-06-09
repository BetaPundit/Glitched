'use client'

import { Lock, Zap } from 'lucide-react'
import { useEditorStore } from '@/lib/stores/editorStore'
import { useUserStore } from '@/lib/stores/userStore'
import { SYSTEM_PRESETS } from '@/lib/data/presets'
import type { Preset } from '@/lib/types/presets'

export function PresetGallery({ scrollable }: { scrollable?: boolean }) {
  const { setLayers, snapshot } = useEditorStore()
  const isPro = useUserStore((s) => s.isPro())

  const applyPreset = (preset: Preset) => {
    if (preset.premium && !isPro) return
    snapshot()
    setLayers(preset.layers.map((l) => ({ ...l, id: crypto.randomUUID() })))
  }

  if (scrollable) {
    // Mobile: grid layout, larger tiles
    return (
      <div className="p-3 grid grid-cols-4 gap-2">
        {SYSTEM_PRESETS.map((preset) => {
          const locked = preset.premium && !isPro
          return (
            <button
              key={preset.id}
              onClick={() => applyPreset(preset)}
              title={preset.description}
              className={`relative rounded-xl overflow-hidden border-2 transition-all active:scale-95
                ${locked
                  ? 'border-transparent opacity-60 cursor-not-allowed'
                  : 'border-transparent active:border-stone-900 cursor-pointer'
                }`}
            >
              <div
                className="w-full aspect-square flex items-end justify-start p-1.5"
                style={{ background: presetGradient(preset.id) }}
              >
                {locked && <Lock className="w-3.5 h-3.5 text-white drop-shadow" />}
                {preset.premium && !locked && <Zap className="w-3.5 h-3.5 text-yellow-300 drop-shadow" />}
              </div>
              <p className="text-[9px] font-semibold text-stone-600 text-center py-1 leading-tight px-0.5 truncate bg-white">
                {preset.name}
              </p>
            </button>
          )
        })}
      </div>
    )
  }

  // Desktop: horizontal scroll strip
  return (
    <div className="p-4 border-b border-stone-100">
      <p className="text-xs font-semibold uppercase tracking-wider text-stone-400 mb-3">Presets</p>
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {SYSTEM_PRESETS.map((preset) => {
          const locked = preset.premium && !isPro
          return (
            <button
              key={preset.id}
              onClick={() => applyPreset(preset)}
              title={preset.description}
              className={`relative shrink-0 w-16 rounded-xl overflow-hidden border-2 transition-all
                ${locked
                  ? 'border-transparent opacity-60 cursor-not-allowed'
                  : 'border-transparent hover:border-stone-900 hover:scale-105 cursor-pointer'
                }`}
            >
              <div
                className="w-16 h-16 flex items-end justify-start p-1"
                style={{ background: presetGradient(preset.id) }}
              >
                {locked && <Lock className="w-3 h-3 text-white drop-shadow" />}
                {preset.premium && !locked && <Zap className="w-3 h-3 text-yellow-300 drop-shadow" />}
              </div>
              <p className="text-[9px] font-semibold text-stone-600 text-center py-1 leading-tight px-0.5 truncate">
                {preset.name}
              </p>
            </button>
          )
        })}
      </div>
    </div>
  )
}

// Deterministic gradient per preset ID for placeholder thumbnails
function presetGradient(id: string): string {
  const gradients: Record<string, string> = {
    'cyberpunk':     'linear-gradient(135deg, #0f0c29, #302b63, #24243e)',
    'vhs-dream':     'linear-gradient(135deg, #1a1a2e, #16213e, #0f3460)',
    'neon-burst':    'linear-gradient(135deg, #f953c6, #b91d73)',
    'glitch-core':   'linear-gradient(135deg, #1f4037, #99f2c8)',
    'dreamy':        'linear-gradient(135deg, #ffecd2, #fcb69f)',
    'spectrum':      'linear-gradient(135deg, #a18cd1, #fbc2eb)',
    'data-mosh':     'linear-gradient(135deg, #d4fc79, #96e6a1)',
    'scanline-city': 'linear-gradient(135deg, #2c3e50, #4ca1af)',
    'pixel-sort-pro':'linear-gradient(135deg, #f7971e, #ffd200)',
    'full-glitch':   'linear-gradient(135deg, #fc4a1a, #f7b733)',
  }
  return gradients[id] || 'linear-gradient(135deg, #667eea, #764ba2)'
}
