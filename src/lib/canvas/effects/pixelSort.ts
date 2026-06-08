import type { EffectFn } from '@/lib/types/effects'

// Premium only — O(n log n) per row, must run in worker
export const pixelSort: EffectFn = (input, params, width, height) => {
  const threshold = (params.threshold as number) ?? 128
  const direction = (params.direction as string) || 'horizontal'
  const reverse = (params.reverse as boolean) ?? false

  const output = new ImageData(
    new Uint8ClampedArray(input.data),
    width,
    height
  )

  const brightness = (r: number, g: number, b: number) =>
    0.299 * r + 0.587 * g + 0.114 * b

  if (direction === 'horizontal') {
    for (let y = 0; y < height; y++) {
      // Extract segments above threshold
      let segStart = -1
      for (let x = 0; x <= width; x++) {
        if (x < width) {
          const idx = (y * width + x) * 4
          const lum = brightness(input.data[idx], input.data[idx + 1], input.data[idx + 2])
          if (lum > threshold && segStart === -1) segStart = x
          if (lum <= threshold && segStart !== -1) {
            sortSegment(output.data, y, segStart, x, width, reverse, brightness)
            segStart = -1
          }
        } else if (segStart !== -1) {
          sortSegment(output.data, y, segStart, x, width, reverse, brightness)
        }
      }
    }
  } else {
    for (let x = 0; x < width; x++) {
      let segStart = -1
      for (let y = 0; y <= height; y++) {
        if (y < height) {
          const idx = (y * width + x) * 4
          const lum = brightness(input.data[idx], input.data[idx + 1], input.data[idx + 2])
          if (lum > threshold && segStart === -1) segStart = y
          if (lum <= threshold && segStart !== -1) {
            sortSegmentV(output.data, x, segStart, y, width, reverse, brightness)
            segStart = -1
          }
        } else if (segStart !== -1) {
          sortSegmentV(output.data, x, segStart, y, width, reverse, brightness)
        }
      }
    }
  }

  return output
}

function sortSegment(
  data: Uint8ClampedArray,
  y: number,
  startX: number,
  endX: number,
  width: number,
  reverse: boolean,
  brightness: (r: number, g: number, b: number) => number
) {
  const pixels: [number, number, number, number][] = []
  for (let x = startX; x < endX; x++) {
    const idx = (y * width + x) * 4
    pixels.push([data[idx], data[idx + 1], data[idx + 2], data[idx + 3]])
  }
  pixels.sort((a, b) => {
    const la = brightness(a[0], a[1], a[2])
    const lb = brightness(b[0], b[1], b[2])
    return reverse ? lb - la : la - lb
  })
  for (let i = 0; i < pixels.length; i++) {
    const idx = (y * width + startX + i) * 4
    data[idx]     = pixels[i][0]
    data[idx + 1] = pixels[i][1]
    data[idx + 2] = pixels[i][2]
    data[idx + 3] = pixels[i][3]
  }
}

function sortSegmentV(
  data: Uint8ClampedArray,
  x: number,
  startY: number,
  endY: number,
  width: number,
  reverse: boolean,
  brightness: (r: number, g: number, b: number) => number
) {
  const pixels: [number, number, number, number][] = []
  for (let y = startY; y < endY; y++) {
    const idx = (y * width + x) * 4
    pixels.push([data[idx], data[idx + 1], data[idx + 2], data[idx + 3]])
  }
  pixels.sort((a, b) => {
    const la = brightness(a[0], a[1], a[2])
    const lb = brightness(b[0], b[1], b[2])
    return reverse ? lb - la : la - lb
  })
  for (let i = 0; i < pixels.length; i++) {
    const idx = ((startY + i) * width + x) * 4
    data[idx]     = pixels[i][0]
    data[idx + 1] = pixels[i][1]
    data[idx + 2] = pixels[i][2]
    data[idx + 3] = pixels[i][3]
  }
}
