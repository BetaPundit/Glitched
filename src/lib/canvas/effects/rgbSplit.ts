import type { EffectFn } from '@/lib/types/effects'

export const rgbSplit: EffectFn = (input, params, width, height) => {
  const redOffsetX = (params.redOffsetX as number) ?? -10
  const redOffsetY = (params.redOffsetY as number) ?? 0
  const blueOffsetX = (params.blueOffsetX as number) ?? 10
  const blueOffsetY = (params.blueOffsetY as number) ?? 0
  const intensity = (params.opacity as number) ?? 0.8

  const output = new ImageData(
    new Uint8ClampedArray(input.data),
    width,
    height
  )

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const destIdx = (y * width + x) * 4

      // Red channel — shifted
      const rSrcX = clamp(x - redOffsetX, 0, width - 1)
      const rSrcY = clamp(y - redOffsetY, 0, height - 1)
      const rSrcIdx = (rSrcY * width + rSrcX) * 4

      // Blue channel — shifted opposite
      const bSrcX = clamp(x - blueOffsetX, 0, width - 1)
      const bSrcY = clamp(y - blueOffsetY, 0, height - 1)
      const bSrcIdx = (bSrcY * width + bSrcX) * 4

      // Blend: lerp between original and shifted channels
      output.data[destIdx]     = lerp(input.data[destIdx],     input.data[rSrcIdx],     intensity)
      output.data[destIdx + 1] = input.data[destIdx + 1]
      output.data[destIdx + 2] = lerp(input.data[destIdx + 2], input.data[bSrcIdx + 2], intensity)
      output.data[destIdx + 3] = input.data[destIdx + 3]
    }
  }

  return output
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v))
}

function lerp(a: number, b: number, t: number) {
  return Math.round(a + (b - a) * t)
}
