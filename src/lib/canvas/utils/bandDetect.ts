// Returns 0–1 fraction for the row with the most interesting color transition
export function detectBestBandRow(imageData: ImageData): number {
  const { data, width, height } = imageData
  let bestScore = -1
  let bestRow = 0.5

  for (let y = 1; y < height - 1; y++) {
    let contrastSum = 0
    let satSum = 0

    for (let x = 0; x < width; x++) {
      const curr = (y * width + x) * 4
      const prev = ((y - 1) * width + x) * 4

      const r = data[curr], g = data[curr + 1], b = data[curr + 2]
      const pr = data[prev], pg = data[prev + 1], pb = data[prev + 2]

      contrastSum += Math.abs(r - pr) + Math.abs(g - pg) + Math.abs(b - pb)

      // Saturation via max-min
      const max = Math.max(r, g, b)
      const min = Math.min(r, g, b)
      satSum += max === 0 ? 0 : (max - min) / max
    }

    const score = (contrastSum / width) * (satSum / width)
    if (score > bestScore) {
      bestScore = score
      bestRow = y
    }
  }

  return bestRow / height
}

// Returns 0–1 fraction for the column with the most interesting color transition
export function detectBestBandCol(imageData: ImageData): number {
  const { data, width, height } = imageData
  let bestScore = -1
  let bestCol = 0.5

  for (let x = 1; x < width - 1; x++) {
    let contrastSum = 0
    let satSum = 0

    for (let y = 0; y < height; y++) {
      const curr = (y * width + x) * 4
      const prev = (y * width + (x - 1)) * 4

      const r = data[curr], g = data[curr + 1], b = data[curr + 2]
      const pr = data[prev], pg = data[prev + 1], pb = data[prev + 2]

      contrastSum += Math.abs(r - pr) + Math.abs(g - pg) + Math.abs(b - pb)

      const max = Math.max(r, g, b)
      const min = Math.min(r, g, b)
      satSum += max === 0 ? 0 : (max - min) / max
    }

    const score = (contrastSum / height) * (satSum / height)
    if (score > bestScore) {
      bestScore = score
      bestCol = x
    }
  }

  return bestCol / width
}
