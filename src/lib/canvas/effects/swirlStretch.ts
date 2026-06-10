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

  // Collect source band rows (independent copies so writes can't corrupt reads)
  const sourceRows: Uint8ClampedArray[] = []
  for (let dy = 0; dy < bandWidth; dy++) {
    const y = Math.min(bandY + dy, height - 1)
    const row = new Uint8ClampedArray(width * 4)
    row.set(input.data.subarray(y * width * 4, (y + 1) * width * 4))
    sourceRows.push(row)
  }

  const step = 0.5

  // Paint each source pixel as a spiral streak. We walk t from OUTER → INNER so
  // that nearer-to-center samples are drawn last and sit "on top". Streak color is
  // composited over whatever is already there, weighted by a fade factor — this
  // makes distant tails translucent while the inner core stays opaque.
  for (let dy = 0; dy < bandWidth; dy++) {
    const srcRow = sourceRows[dy]
    const by = bandY + dy

    for (let bx = 0; bx < width; bx++) {
      const srcIdx = bx * 4
      const a = srcRow[srcIdx + 3]
      if (a === 0) continue
      const r = srcRow[srcIdx]
      const g = srcRow[srcIdx + 1]
      const b = srcRow[srcIdx + 2]

      const dx0 = bx - centerX
      const dy0 = by - centerY
      const theta0 = Math.atan2(dy0, dx0)

      for (let t = maxRadius; t >= 0; t -= step) {
        const tFrac = maxRadius > 0 ? t / maxRadius : 0
        const thetaOut = theta0 + twistAngle * tFrac
        const cos = Math.cos(thetaOut)
        const sin = Math.sin(thetaOut)
        const baseX = centerX + t * cos
        const baseY = centerY + t * sin

        // weight: full strength near the core, tapering outward when fadeOut is on
        const w = fadeOut ? Math.max(0, 1 - tFrac * 0.85) : 1

        // 2x2 splat to keep streaks gap-free at larger radii
        for (let oy = 0; oy < 2; oy++) {
          for (let ox = 0; ox < 2; ox++) {
            const xOut = Math.round(baseX) + ox
            const yOut = Math.round(baseY) + oy
            if (xOut < 0 || xOut >= width || yOut < 0 || yOut >= height) continue
            const di = (yOut * width + xOut) * 4
            out[di]     = out[di]     + (r - out[di]) * w
            out[di + 1] = out[di + 1] + (g - out[di + 1]) * w
            out[di + 2] = out[di + 2] + (b - out[di + 2]) * w
          }
        }
      }
    }
  }

  return output
}
