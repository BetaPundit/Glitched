import type { EffectFn } from '@/lib/types/effects'
import { bilinear } from '../utils/bilinear'

export const radialStretch: EffectFn = (input, params, width, height) => {
  const cx = ((params.centerX as number) ?? 0.5) * width
  const cy = ((params.centerY as number) ?? 0.5) * height
  const bandRadius = ((params.bandRadius as number) ?? 0.3) * Math.max(width, height)
  const bandWidth = Math.max(1, (params.bandWidth as number) ?? 10)
  const stretchInner = ((params.stretchInner as number) ?? 0.1) * Math.max(width, height)
  const stretchOuter = ((params.stretchOuter as number) ?? 0.7) * Math.max(width, height)
  const angleStartDeg = (params.angleStart as number) ?? 0
  const angleEndDeg = (params.angleEnd as number) ?? 360

  const angleStartRad = angleStartDeg * (Math.PI / 180)
  const angleEndRad = angleEndDeg * (Math.PI / 180)
  const fullCircle = Math.abs(angleEndDeg - angleStartDeg) >= 360

  const output = new ImageData(new Uint8ClampedArray(input.data), width, height)
  const out = output.data
  const buf = new Uint8ClampedArray(4)

  const stretchRange = stretchOuter - stretchInner

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const dx = x - cx
      const dy = y - cy
      const r = Math.sqrt(dx * dx + dy * dy)

      if (r < stretchInner || r > stretchOuter) continue

      const theta = Math.atan2(dy, dx)

      // Check angle range
      if (!fullCircle) {
        let normTheta = theta
        if (normTheta < angleStartRad) normTheta += 2 * Math.PI
        if (normTheta < angleStartRad || normTheta > angleEndRad) continue
      }

      // Map destination radius back to source ring
      const tFrac = (r - stretchInner) / stretchRange
      const rSrc = bandRadius + tFrac * bandWidth

      const srcX = cx + rSrc * Math.cos(theta)
      const srcY = cy + rSrc * Math.sin(theta)

      bilinear(input.data, width, height, srcX, srcY, buf, 0)

      const destIdx = (y * width + x) * 4
      out[destIdx]     = buf[0]
      out[destIdx + 1] = buf[1]
      out[destIdx + 2] = buf[2]
      out[destIdx + 3] = buf[3]
    }
  }

  return output
}
