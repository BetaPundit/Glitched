import type { EffectFn, EffectLayer } from '@/lib/types/effects'

export function runPipeline(
  source: ImageData,
  layers: EffectLayer[],
  effectFns: Map<string, EffectFn>
): ImageData {
  const width = source.width
  const height = source.height

  // Ping-pong buffers: reuse two Uint8ClampedArrays to avoid per-layer allocations
  let bufA = new Uint8ClampedArray(source.data)
  let bufB = new Uint8ClampedArray(source.data.length)

  let currentIsA = true
  let hasProcessed = false

  for (const layer of layers) {
    if (!layer.enabled) continue
    const fn = effectFns.get(layer.effectId)
    if (!fn) continue

    const inputBuf = currentIsA ? bufA : bufB
    const input = new ImageData(new Uint8ClampedArray(inputBuf), width, height)
    const result = fn(input, layer.params, width, height)

    const outputBuf = currentIsA ? bufB : bufA
    if (layer.opacity >= 1) {
      outputBuf.set(result.data)
    } else {
      // Blend with previous frame at given opacity
      for (let i = 0; i < inputBuf.length; i += 4) {
        outputBuf[i]     = lerp(inputBuf[i],     result.data[i],     layer.opacity)
        outputBuf[i + 1] = lerp(inputBuf[i + 1], result.data[i + 1], layer.opacity)
        outputBuf[i + 2] = lerp(inputBuf[i + 2], result.data[i + 2], layer.opacity)
        outputBuf[i + 3] = inputBuf[i + 3]
      }
    }

    currentIsA = !currentIsA
    hasProcessed = true
  }

  if (!hasProcessed) {
    return new ImageData(new Uint8ClampedArray(source.data), width, height)
  }

  // After each layer we flip currentIsA, so the most recent result now lives in
  // the buffer that currentIsA points to as the *next* input: (currentIsA ? bufA : bufB).
  const finalBuf = currentIsA ? bufA : bufB
  return new ImageData(new Uint8ClampedArray(finalBuf), width, height)
}

function lerp(a: number, b: number, t: number) {
  return Math.round(a + (b - a) * t)
}
