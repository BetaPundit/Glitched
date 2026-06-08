import type { EffectLayer } from './effects'

export interface Preset {
  id: string
  name: string
  description: string
  thumbnail: string
  layers: EffectLayer[]
  premium: boolean
  category: 'stretch' | 'glitch' | 'chromatic' | 'sort' | 'mixed'
  createdBy: 'system' | string
  usageCount: number
  createdAt: string
}
