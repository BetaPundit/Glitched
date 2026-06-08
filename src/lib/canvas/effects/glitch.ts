import type { EffectFn } from '@/lib/types/effects'

export const glitch: EffectFn = (input, params, width, height) => {
  const intensity = (params.intensity as number) ?? 0.3
  const blockSize = Math.max(2, (params.blockSize as number) ?? 20)
  const seed = (params.seed as number) ?? 42
  const scanLines = (params.scanLines as boolean) ?? false
  const colorShift = (params.colorShift as number) ?? 5

  const output = new ImageData(
    new Uint8ClampedArray(input.data),
    width,
    height
  )

  const rand = seededRandom(seed)
  const numBlocks = Math.floor(intensity * 60)

  // Block displacement glitch
  for (let i = 0; i < numBlocks; i++) {
    const blockX = Math.floor(rand() * width)
    const blockY = Math.floor(rand() * height)
    const bw = Math.floor(rand() * blockSize * 2) + blockSize
    const bh = Math.floor(rand() * 4) + 1
    const offsetX = Math.floor((rand() - 0.5) * width * intensity)
    const channelShift = Math.floor(rand() * colorShift)

    for (let y = blockY; y < Math.min(blockY + bh, height); y++) {
      for (let x = blockX; x < Math.min(blockX + bw, width); x++) {
        const srcX = clamp(x + offsetX, 0, width - 1)
        const srcIdx = (y * width + srcX) * 4
        const destIdx = (y * width + x) * 4

        output.data[destIdx]     = clamp(input.data[srcIdx]     + channelShift, 0, 255)
        output.data[destIdx + 1] = input.data[srcIdx + 1]
        output.data[destIdx + 2] = clamp(input.data[srcIdx + 2] - channelShift, 0, 255)
        output.data[destIdx + 3] = input.data[srcIdx + 3]
      }
    }
  }

  // Optional CRT scan lines
  if (scanLines) {
    for (let y = 0; y < height; y += 2) {
      for (let x = 0; x < width; x++) {
        const idx = (y * width + x) * 4
        output.data[idx]     = Math.floor(output.data[idx]     * 0.75)
        output.data[idx + 1] = Math.floor(output.data[idx + 1] * 0.75)
        output.data[idx + 2] = Math.floor(output.data[idx + 2] * 0.75)
      }
    }
  }

  return output
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v))
}

function seededRandom(seed: number) {
  let s = seed
  return () => {
    s |= 0; s = s + 0x6D2B79F5 | 0
    let t = Math.imul(s ^ s >>> 15, 1 | s)
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t
    return ((t ^ t >>> 14) >>> 0) / 4294967296
  }
}
