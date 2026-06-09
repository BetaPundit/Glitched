'use client'

import { useState } from 'react'
import { Plus, Trash2, Eye, EyeOff, Lock, Sparkles } from 'lucide-react'
import { useEditorStore } from '@/lib/stores/editorStore'
import { useUserStore } from '@/lib/stores/userStore'
import { EFFECT_DEFINITIONS } from '@/lib/canvas/effects'
import { detectBestBandRow, detectBestBandCol } from '@/lib/canvas/utils/bandDetect'
import type { EffectId, EffectLayer } from '@/lib/types/effects'

const EFFECT_IDS: EffectId[] = ['pixelStretch', 'verticalStretch', 'swirlStretch', 'radialStretch', 'rgbSplit', 'glitch', 'pixelSort']

export function EffectPanel() {
  const { layers, activeLayerId, addLayer, removeLayer, toggleLayer, setActiveLayer, updateLayerParam } =
    useEditorStore()
  const isPro = useUserStore((s) => s.isPro())
  const [showAddMenu, setShowAddMenu] = useState(false)

  const activeLayer = layers.find((l) => l.id === activeLayerId)

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Layer Stack */}
      <div className="p-4 border-b border-stone-100">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-stone-400">Effects</span>
          <button
            onClick={() => setShowAddMenu((v) => !v)}
            className="flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-lg
                       bg-stone-900 text-white hover:bg-stone-700 transition-colors"
          >
            <Plus className="w-3 h-3" /> Add
          </button>
        </div>

        {showAddMenu && (
          <div className="mt-2 rounded-xl border border-stone-200 overflow-hidden shadow-sm">
            {EFFECT_IDS.map((id) => {
              const def = EFFECT_DEFINITIONS[id]
              return (
                <button
                  key={id}
                  onClick={() => { addLayer(id); setShowAddMenu(false) }}
                  className="w-full flex items-center justify-between px-3 py-2 text-sm
                             hover:bg-stone-50 transition-colors border-b border-stone-100 last:border-0"
                >
                  <span className="font-medium text-stone-700">{def.label}</span>
                  {def.premium && !isPro && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-700">PRO</span>
                  )}
                </button>
              )
            })}
          </div>
        )}

        <div className="flex flex-col gap-1 mt-3">
          {layers.length === 0 && (
            <p className="text-xs text-stone-400 text-center py-4">No effects yet — add one above</p>
          )}
          {layers.map((layer) => (
            <LayerItem
              key={layer.id}
              layer={layer}
              active={layer.id === activeLayerId}
              onActivate={() => setActiveLayer(layer.id)}
              onToggle={() => toggleLayer(layer.id)}
              onRemove={() => removeLayer(layer.id)}
            />
          ))}
        </div>
      </div>

      {/* Param Sliders for active layer */}
      {activeLayer && (
        <ParamSliders layer={activeLayer} isPro={isPro} />
      )}
    </div>
  )
}

function LayerItem({
  layer, active, onActivate, onToggle, onRemove,
}: {
  layer: EffectLayer
  active: boolean
  onActivate: () => void
  onToggle: () => void
  onRemove: () => void
}) {
  const def = EFFECT_DEFINITIONS[layer.effectId]
  return (
    <div
      onClick={onActivate}
      className={`flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-colors
        ${active ? 'bg-stone-900 text-white' : 'hover:bg-stone-50 text-stone-700'}`}
    >
      <button
        onClick={(e) => { e.stopPropagation(); onToggle() }}
        className="shrink-0 opacity-60 hover:opacity-100"
      >
        {layer.enabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
      </button>
      <span className="flex-1 text-sm font-medium truncate">{def.label}</span>
      <button
        onClick={(e) => { e.stopPropagation(); onRemove() }}
        className="shrink-0 opacity-40 hover:opacity-100"
      >
        <Trash2 className="w-3 h-3" />
      </button>
    </div>
  )
}

function ParamSliders({ layer, isPro }: { layer: EffectLayer; isPro: boolean }) {
  const def = EFFECT_DEFINITIONS[layer.effectId]
  const updateParam = useEditorStore((s) => s.updateLayerParam)
  const sourceImageData = useEditorStore((s) => s.sourceImageData)

  const handleAutoDetect = (paramId: string) => {
    if (!sourceImageData) return
    const direction = layer.params.direction as string
    const value = direction === 'vertical'
      ? detectBestBandCol(sourceImageData)
      : detectBestBandRow(sourceImageData)
    updateParam(layer.id, paramId, Math.round(value * 1000) / 1000)
  }

  return (
    <div className="flex-1 overflow-y-auto p-4">
      <p className="text-xs font-semibold uppercase tracking-wider text-stone-400 mb-4">
        {def.label} Settings
      </p>
      <div className="flex flex-col gap-5">
        {def.params.map((param) => {
          const locked = param.premium && !isPro
          const value = layer.params[param.id]

          return (
            <div key={param.id} className={`relative ${locked ? 'opacity-60' : ''}`}>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-medium text-stone-600 flex items-center gap-1">
                  {param.label}
                  {locked && <Lock className="w-3 h-3 text-amber-500" />}
                </label>
                <div className="flex items-center gap-1.5">
                  {param.id === 'bandStart' && sourceImageData && (
                    <button
                      onClick={() => handleAutoDetect(param.id)}
                      className="flex items-center gap-0.5 text-[10px] font-semibold px-1.5 py-0.5 rounded
                                 bg-stone-100 text-stone-500 hover:bg-stone-200 hover:text-stone-700 transition-colors"
                      title="Auto-detect best band position"
                    >
                      <Sparkles className="w-2.5 h-2.5" /> Auto
                    </button>
                  )}
                  {param.type === 'range' && (
                    <span className="text-xs text-stone-400 font-mono">
                      {typeof value === 'number' ? value.toFixed(param.step && param.step < 0.1 ? 2 : 0) : String(value)}
                    </span>
                  )}
                </div>
              </div>

              {param.type === 'range' && (
                <input
                  type="range"
                  min={param.min}
                  max={param.max}
                  step={param.step}
                  value={value as number}
                  disabled={locked}
                  onChange={(e) => updateParam(layer.id, param.id, parseFloat(e.target.value))}
                  className="w-full h-2 rounded-full appearance-none bg-stone-200
                             [&::-webkit-slider-thumb]:appearance-none
                             [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5
                             [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-stone-900
                             [&::-webkit-slider-thumb]:shadow-sm
                             disabled:cursor-not-allowed"
                />
              )}

              {param.type === 'boolean' && (
                <button
                  disabled={locked}
                  onClick={() => !locked && updateParam(layer.id, param.id, !value)}
                  className={`w-12 h-6 rounded-full transition-colors relative
                    ${value ? 'bg-stone-900' : 'bg-stone-200'}
                    disabled:cursor-not-allowed`}
                >
                  <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform
                    ${value ? 'translate-x-6' : 'translate-x-0.5'}`} />
                </button>
              )}

              {param.type === 'select' && (
                <select
                  disabled={locked}
                  value={value as string}
                  onChange={(e) => updateParam(layer.id, param.id, e.target.value)}
                  className="w-full text-xs rounded-lg border border-stone-200 px-2 py-1.5
                             bg-white text-stone-700 disabled:cursor-not-allowed"
                >
                  {param.options?.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              )}

              {locked && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-[10px] font-bold px-2 py-1 rounded-lg bg-amber-100 text-amber-700">
                    Pro feature — upgrade to unlock
                  </span>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
