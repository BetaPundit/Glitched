import type { EffectDefinition, EffectFn, EffectId } from '@/lib/types/effects'
import { pixelStretch } from './pixelStretch'
import { rgbSplit } from './rgbSplit'
import { glitch } from './glitch'
import { pixelSort } from './pixelSort'

export const EFFECT_FNS: Record<EffectId, EffectFn> = {
  pixelStretch,
  verticalStretch: (input, params, w, h) =>
    pixelStretch(input, { ...params, direction: 'vertical' }, w, h),
  rgbSplit,
  glitch,
  pixelSort,
}

export const EFFECT_DEFINITIONS: Record<EffectId, EffectDefinition> = {
  pixelStretch: {
    id: 'pixelStretch',
    label: 'Pixel Stretch',
    description: 'Stretch a band of pixels horizontally across the image',
    premium: false,
    thumbnail: '/presets/pixel-stretch.jpg',
    params: [
      { id: 'bandStart',       label: 'Source Position',  type: 'range',  min: 0,    max: 1,    step: 0.001, default: 0.5,          premium: false },
      { id: 'bandWidth',       label: 'Band Width',        type: 'range',  min: 1,    max: 50,   step: 1,     default: 5,            premium: false },
      { id: 'stretchStart',    label: 'Stretch Start',     type: 'range',  min: 0,    max: 1,    step: 0.001, default: 0.0,          premium: false },
      { id: 'stretchEnd',      label: 'Stretch End',       type: 'range',  min: 0,    max: 1,    step: 0.001, default: 1.0,          premium: false },
      { id: 'organicVariance', label: 'Organic Variance',  type: 'range',  min: 0,    max: 50,   step: 1,     default: 5,            premium: true  },
      { id: 'direction',       label: 'Direction',         type: 'select', default: 'horizontal', premium: false, options: ['horizontal', 'vertical'] },
    ],
  },
  verticalStretch: {
    id: 'verticalStretch',
    label: 'Vertical Stretch',
    description: 'Stretch a band of pixels vertically down the image',
    premium: false,
    thumbnail: '/presets/vertical-stretch.jpg',
    params: [
      { id: 'bandStart',    label: 'Source Position', type: 'range', min: 0, max: 1, step: 0.001, default: 0.5,  premium: false },
      { id: 'bandWidth',    label: 'Band Width',       type: 'range', min: 1, max: 50, step: 1,    default: 5,    premium: false },
      { id: 'stretchStart', label: 'Stretch Start',    type: 'range', min: 0, max: 1, step: 0.001, default: 0.0,  premium: false },
      { id: 'stretchEnd',   label: 'Stretch End',      type: 'range', min: 0, max: 1, step: 0.001, default: 1.0,  premium: false },
    ],
  },
  rgbSplit: {
    id: 'rgbSplit',
    label: 'RGB Split',
    description: 'Chromatic aberration — split the color channels',
    premium: false,
    thumbnail: '/presets/rgb-split.jpg',
    params: [
      { id: 'redOffsetX',  label: 'Red X',     type: 'range', min: -100, max: 100, step: 1, default: -10, premium: false },
      { id: 'redOffsetY',  label: 'Red Y',     type: 'range', min: -100, max: 100, step: 1, default: 0,   premium: true  },
      { id: 'blueOffsetX', label: 'Blue X',    type: 'range', min: -100, max: 100, step: 1, default: 10,  premium: false },
      { id: 'blueOffsetY', label: 'Blue Y',    type: 'range', min: -100, max: 100, step: 1, default: 0,   premium: true  },
      { id: 'opacity',     label: 'Intensity', type: 'range', min: 0,    max: 1,   step: 0.01, default: 0.8, premium: false },
    ],
  },
  pixelSort: {
    id: 'pixelSort',
    label: 'Pixel Sort',
    description: 'Sort pixels by brightness within threshold bands',
    premium: true,
    thumbnail: '/presets/pixel-sort.jpg',
    params: [
      { id: 'threshold', label: 'Threshold',  type: 'range',  min: 0,   max: 255, step: 1,  default: 128,          premium: true },
      { id: 'direction', label: 'Direction',  type: 'select', default: 'horizontal',          premium: true, options: ['horizontal', 'vertical'] },
      { id: 'reverse',   label: 'Reverse',    type: 'boolean', default: false,                premium: true },
    ],
  },
  glitch: {
    id: 'glitch',
    label: 'Glitch',
    description: 'Block displacement and scan-line glitch art',
    premium: false,
    thumbnail: '/presets/glitch.jpg',
    params: [
      { id: 'intensity',  label: 'Intensity',   type: 'range',   min: 0, max: 1,    step: 0.01, default: 0.3,  premium: false },
      { id: 'blockSize',  label: 'Block Size',  type: 'range',   min: 2, max: 80,   step: 1,    default: 20,   premium: false },
      { id: 'seed',       label: 'Seed',        type: 'range',   min: 0, max: 9999, step: 1,    default: 42,   premium: false },
      { id: 'scanLines',  label: 'Scan Lines',  type: 'boolean', default: false,                               premium: true  },
      { id: 'colorShift', label: 'Color Shift', type: 'range',   min: 0, max: 50,   step: 1,    default: 5,    premium: true  },
    ],
  },
}
