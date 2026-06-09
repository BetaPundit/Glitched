export type EffectId =
  | 'pixelStretch'
  | 'verticalStretch'
  | 'rgbSplit'
  | 'pixelSort'
  | 'glitch'
  | 'swirlStretch'
  | 'radialStretch'

export interface EffectParam {
  id: string
  label: string
  type: 'range' | 'select' | 'boolean' | 'color'
  min?: number
  max?: number
  step?: number
  default: number | string | boolean
  premium: boolean
  description?: string
  options?: string[]
}

export interface EffectDefinition {
  id: EffectId
  label: string
  description: string
  params: EffectParam[]
  premium: boolean
  thumbnail: string
}

export type EffectParamValues = Record<string, number | string | boolean>

export type EffectFn = (
  input: ImageData,
  params: EffectParamValues,
  width: number,
  height: number
) => ImageData

export interface EffectLayer {
  id: string
  effectId: EffectId
  params: EffectParamValues
  enabled: boolean
  opacity: number
}
