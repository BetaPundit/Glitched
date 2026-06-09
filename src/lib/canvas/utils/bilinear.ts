export function bilinear(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  x: number,
  y: number,
  out: Uint8ClampedArray,
  outIdx: number
): void {
  const x0 = Math.floor(x)
  const y0 = Math.floor(y)
  const x1 = Math.min(x0 + 1, width - 1)
  const y1 = Math.min(y0 + 1, height - 1)
  const fx = x - x0
  const fy = y - y0

  const x0c = Math.max(0, Math.min(width - 1, x0))
  const y0c = Math.max(0, Math.min(height - 1, y0))
  const x1c = Math.max(0, Math.min(width - 1, x1))
  const y1c = Math.max(0, Math.min(height - 1, y1))

  const i00 = (y0c * width + x0c) * 4
  const i10 = (y0c * width + x1c) * 4
  const i01 = (y1c * width + x0c) * 4
  const i11 = (y1c * width + x1c) * 4

  for (let c = 0; c < 4; c++) {
    const top = data[i00 + c] * (1 - fx) + data[i10 + c] * fx
    const bot = data[i01 + c] * (1 - fx) + data[i11 + c] * fx
    out[outIdx + c] = top * (1 - fy) + bot * fy
  }
}
