import type { EffectFn } from '@/lib/types/effects'

export const pixelStretch: EffectFn = (input, params, width, height) => {
  const direction = (params.direction as string) || 'horizontal'
  const bandStart = (params.bandStart as number) ?? 0.5
  const bandWidth = Math.max(1, (params.bandWidth as number) ?? 5)
  const stretchStart = (params.stretchStart as number) ?? 0.0
  const stretchEnd = (params.stretchEnd as number) ?? 1.0
  const organicVariance = (params.organicVariance as number) ?? 5
  const boundaryShape = (params.boundaryShape as string) || 'straight'
  const curveAmount = (params.curveAmount as number) ?? 80

  const output = new ImageData(
    new Uint8ClampedArray(input.data),
    width,
    height
  )

  if (direction === 'horizontal') {
    const bandY = Math.floor(bandStart * height)
    const stretchStartY = Math.floor(stretchStart * height)
    const stretchEndY = Math.floor(stretchEnd * height)
    const zoneHeight = stretchEndY - stretchStartY || 1

    const sourceRows: Uint8ClampedArray[] = []
    for (let dy = 0; dy < bandWidth; dy++) {
      const y = Math.min(bandY + dy, height - 1)
      const rowStart = y * width * 4
      sourceRows.push(new Uint8ClampedArray(input.data.buffer, rowStart, width * 4))
    }

    const seededRand = seededRandom(42)

    for (let y = stretchStartY; y < stretchEndY; y++) {
      const variance = (seededRand() - 0.5) * organicVariance * 2
      const sourceRow = sourceRows[(y - stretchStartY) % sourceRows.length]
      const destRowStart = y * width * 4
      const tFrac = (y - stretchStartY) / zoneHeight

      // Compute horizontal extent based on boundary shape
      let xMin = 0
      let xMax = width
      if (boundaryShape === 'sine') {
        // Pinched in the middle, full width at the ends
        const offset = Math.round(Math.sin(tFrac * Math.PI) * curveAmount)
        xMin = Math.min(Math.floor(width / 2), offset)
        xMax = width - xMin
      } else if (boundaryShape === 'hourglass') {
        // Wide in the middle, pinched toward the ends — pinch depth = curveAmount
        const inset = Math.round((1 - Math.abs(Math.sin(tFrac * Math.PI))) * curveAmount)
        xMin = Math.min(Math.floor(width / 2), inset)
        xMax = width - xMin
      }

      for (let x = 0; x < width; x++) {
        if (x < xMin || x >= xMax) continue
        const srcX = Math.max(0, Math.min(width - 1, x + Math.round(variance)))
        const srcPixel = srcX * 4
        const destPixel = destRowStart + x * 4
        output.data[destPixel]     = sourceRow[srcPixel]
        output.data[destPixel + 1] = sourceRow[srcPixel + 1]
        output.data[destPixel + 2] = sourceRow[srcPixel + 2]
        output.data[destPixel + 3] = sourceRow[srcPixel + 3]
      }
    }
  } else {
    // Vertical: stretch columns
    const bandX = Math.floor(bandStart * width)
    const stretchStartX = Math.floor(stretchStart * width)
    const stretchEndX = Math.floor(stretchEnd * width)

    const sourceCols: Uint8ClampedArray[] = []
    for (let dx = 0; dx < bandWidth; dx++) {
      const x = Math.min(bandX + dx, width - 1)
      const col = new Uint8ClampedArray(height * 4)
      for (let y = 0; y < height; y++) {
        const srcIdx = (y * width + x) * 4
        const destIdx = y * 4
        col[destIdx]     = input.data[srcIdx]
        col[destIdx + 1] = input.data[srcIdx + 1]
        col[destIdx + 2] = input.data[srcIdx + 2]
        col[destIdx + 3] = input.data[srcIdx + 3]
      }
      sourceCols.push(col)
    }

    const seededRand = seededRandom(42)

    for (let x = stretchStartX; x < stretchEndX; x++) {
      const variance = (seededRand() - 0.5) * organicVariance * 2
      const sourceCol = sourceCols[(x - stretchStartX) % sourceCols.length]

      for (let y = 0; y < height; y++) {
        const srcY = Math.max(0, Math.min(height - 1, y + Math.round(variance)))
        const srcPixel = srcY * 4
        const destPixel = (y * width + x) * 4
        output.data[destPixel]     = sourceCol[srcPixel]
        output.data[destPixel + 1] = sourceCol[srcPixel + 1]
        output.data[destPixel + 2] = sourceCol[srcPixel + 2]
        output.data[destPixel + 3] = sourceCol[srcPixel + 3]
      }
    }
  }

  return output
}

// Seeded PRNG (mulberry32) for reproducible organic variance
function seededRandom(seed: number) {
  let s = seed
  return () => {
    s |= 0; s = s + 0x6D2B79F5 | 0
    let t = Math.imul(s ^ s >>> 15, 1 | s)
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t
    return ((t ^ t >>> 14) >>> 0) / 4294967296
  }
}
