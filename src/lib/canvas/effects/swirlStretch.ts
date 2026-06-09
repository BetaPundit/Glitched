import type { EffectFn } from '@/lib/types/effects'

export const swirlStretch: EffectFn = (input, params, width, height) => {
  const centerX = ((params.centerX as number) ?? 0.5) * width
  const centerY = ((params.centerY as number) ?? 0.5) * height
  const bandStart = (params.bandStart as number) ?? 0.4
  const bandWidth = Math.max(1, (params.bandWidth as number) ?? 10)
  const twistAngle = ((params.twistAngle as number) ?? 120) * (Math.PI / 180)
  const maxRadius = ((params.maxRadius as number) ?? 1.0) * Math.max(width, height)
  const fadeOut = (params.fadeOut as boolean) ?? true

  const output = new ImageData(new Uint8ClampedArray(input.data), width, height)
  const out = output.data

  const bandY = Math.floor(bandStart * height)

  // Collect source band rows
  const sourceRows: Uint8ClampedArray[] = []
  for (let dy = 0; dy < bandWidth; dy++) {
    const y = Math.min(bandY + dy, height - 1)
    const row = new Uint8ClampedArray(width * 4)
    row.set(input.data.subarray(y * width * 4, (y + 1) * width * 4))
    sourceRows.push(row)
  }

  // Forward mapping: for each source pixel, paint streaks outward along spiral paths
  // Step at sub-pixel density (0.5px steps) to avoid gaps
  const step = 0.5

  for (let dy = 0; dy < bandWidth; dy++) {
    const srcRow = sourceRows[dy]

    for (let bx = 0; bx < width; bx++) {
      const srcIdx = bx * 4
      const r = srcRow[srcIdx]
      const g = srcRow[srcIdx + 1]
      const b = srcRow[srcIdx + 2]
      const a = srcRow[srcIdx + 3]
      if (a === 0) continue

      const by = bandY + dy
      const dx0 = bx - centerX
      const dy0 = by - centerY
      const theta0 = Math.atan2(dy0, dx0)

      for (let t = 0; t <= maxRadius; t += step) {
        const tFrac = t / maxRadius
        const thetaOut = theta0 + twistAngle * tFrac
        const xOut = Math.round(centerX + t * Math.cos(thetaOut))
        const yOut = Math.round(centerY + t * Math.sin(thetaOut))

        if (xOut < 0 || xOut >= width || yOut < 0 || yOut >= height) continue

        const destIdx = (yOut * width + xOut) * 4
        const alpha = fadeOut ? Math.round(a * (1 - tFrac * 0.6)) : a

        // Only overwrite if new alpha is stronger (prevents later pixels from erasing earlier ones)
        if (alpha > out[destIdx + 3] || t < 2) {
          out[destIdx]     = r
          out[destIdx + 1] = g
          out[destIdx + 2] = b
          out[destIdx + 3] = alpha
        }
      }
    }
  }

  return output
}
