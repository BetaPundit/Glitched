import { create } from 'zustand'
import { nanoid } from 'nanoid'
import type { EffectId, EffectLayer, EffectParamValues } from '@/lib/types/effects'
import { EFFECT_DEFINITIONS } from '@/lib/canvas/effects'

interface EditorState {
  sourceFile: File | null
  sourceUrl: string | null
  sourceDimensions: { w: number; h: number } | null
  sourceImageData: ImageData | null
  layers: EffectLayer[]
  activeLayerId: string | null
  past: EffectLayer[][]
  future: EffectLayer[][]
  isProcessing: boolean

  setSourceFile: (file: File | null) => void
  setSourceUrl: (url: string | null) => void
  setSourceDimensions: (dims: { w: number; h: number } | null) => void
  setSourceImageData: (data: ImageData | null) => void
  addLayer: (effectId: EffectId) => void
  removeLayer: (id: string) => void
  reorderLayers: (from: number, to: number) => void
  setActiveLayer: (id: string | null) => void
  updateLayerParam: (layerId: string, paramKey: string, value: EffectParamValues[string]) => void
  toggleLayer: (id: string) => void
  setLayerOpacity: (id: string, opacity: number) => void
  setLayers: (layers: EffectLayer[]) => void
  setProcessing: (v: boolean) => void
  undo: () => void
  redo: () => void
  snapshot: () => void
  reset: () => void
}

export const useEditorStore = create<EditorState>((set, get) => ({
  sourceFile: null,
  sourceUrl: null,
  sourceDimensions: null,
  sourceImageData: null,
  layers: [],
  activeLayerId: null,
  past: [],
  future: [],
  isProcessing: false,

  setSourceFile: (file) => set({ sourceFile: file }),
  setSourceUrl: (url) => set({ sourceUrl: url }),
  setSourceDimensions: (dims) => set({ sourceDimensions: dims }),
  setSourceImageData: (data) => set({ sourceImageData: data }),
  setProcessing: (v) => set({ isProcessing: v }),

  addLayer: (effectId) => {
    const def = EFFECT_DEFINITIONS[effectId]
    const defaultParams = Object.fromEntries(
      def.params.map((p) => [p.id, p.default])
    )
    const layer: EffectLayer = {
      id: nanoid(),
      effectId,
      params: defaultParams,
      enabled: true,
      opacity: 1,
    }
    set((s) => ({
      layers: [...s.layers, layer],
      activeLayerId: layer.id,
      past: [...s.past, s.layers],
      future: [],
    }))
  },

  removeLayer: (id) =>
    set((s) => ({
      layers: s.layers.filter((l) => l.id !== id),
      activeLayerId: s.activeLayerId === id ? null : s.activeLayerId,
      past: [...s.past, s.layers],
      future: [],
    })),

  reorderLayers: (from, to) =>
    set((s) => {
      const layers = [...s.layers]
      const [moved] = layers.splice(from, 1)
      layers.splice(to, 0, moved)
      return { layers, past: [...s.past, s.layers], future: [] }
    }),

  setActiveLayer: (id) => set({ activeLayerId: id }),

  updateLayerParam: (layerId, paramKey, value) =>
    set((s) => ({
      layers: s.layers.map((l) =>
        l.id === layerId ? { ...l, params: { ...l.params, [paramKey]: value } } : l
      ),
    })),

  toggleLayer: (id) =>
    set((s) => ({
      layers: s.layers.map((l) =>
        l.id === id ? { ...l, enabled: !l.enabled } : l
      ),
    })),

  setLayerOpacity: (id, opacity) =>
    set((s) => ({
      layers: s.layers.map((l) =>
        l.id === id ? { ...l, opacity } : l
      ),
    })),

  setLayers: (layers) => set({ layers }),

  undo: () =>
    set((s) => {
      if (s.past.length === 0) return s
      const past = [...s.past]
      const prev = past.pop()!
      return { layers: prev, past, future: [s.layers, ...s.future] }
    }),

  redo: () =>
    set((s) => {
      if (s.future.length === 0) return s
      const future = [...s.future]
      const next = future.shift()!
      return { layers: next, past: [...s.past, s.layers], future }
    }),

  snapshot: () =>
    set((s) => ({ past: [...s.past, s.layers], future: [] })),

  reset: () =>
    set({
      sourceFile: null,
      sourceUrl: null,
      sourceDimensions: null,
      sourceImageData: null,
      layers: [],
      activeLayerId: null,
      past: [],
      future: [],
      isProcessing: false,
    }),
}))
