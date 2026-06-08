'use client'

import type { EffectLayer } from '@/lib/types/effects'
import { EFFECT_FNS } from './effects'
import { runPipeline } from './pipeline'

const PREVIEW_MAX_DIM = 600

export class CanvasEngine {
  private sourceImageData: ImageData | null = null
  private sourceDimensions: { w: number; h: number } | null = null
  private previewCanvas: HTMLCanvasElement | null = null
  private previewCtx: CanvasRenderingContext2D | null = null
  private lowResImageData: ImageData | null = null
  private effectFns = new Map(Object.entries(EFFECT_FNS))

  attachPreviewCanvas(canvas: HTMLCanvasElement) {
    this.previewCanvas = canvas
    this.previewCtx = canvas.getContext('2d')
  }

  async loadImageFromFile(file: File): Promise<{ w: number; h: number }> {
    return new Promise((resolve, reject) => {
      const img = new Image()
      const url = URL.createObjectURL(file)
      img.onload = () => {
        const offscreen = document.createElement('canvas')
        offscreen.width = img.naturalWidth
        offscreen.height = img.naturalHeight
        const ctx = offscreen.getContext('2d')!
        ctx.drawImage(img, 0, 0)
        this.sourceImageData = ctx.getImageData(0, 0, img.naturalWidth, img.naturalHeight)
        this.sourceDimensions = { w: img.naturalWidth, h: img.naturalHeight }
        this.lowResImageData = this.downscale(this.sourceImageData, PREVIEW_MAX_DIM)
        URL.revokeObjectURL(url)
        resolve(this.sourceDimensions)
      }
      img.onerror = reject
      img.src = url
    })
  }

  async loadImageFromUrl(url: string): Promise<{ w: number; h: number }> {
    return new Promise((resolve, reject) => {
      const img = new Image()
      img.crossOrigin = 'anonymous'
      img.onload = () => {
        const offscreen = document.createElement('canvas')
        offscreen.width = img.naturalWidth
        offscreen.height = img.naturalHeight
        const ctx = offscreen.getContext('2d')!
        ctx.drawImage(img, 0, 0)
        this.sourceImageData = ctx.getImageData(0, 0, img.naturalWidth, img.naturalHeight)
        this.sourceDimensions = { w: img.naturalWidth, h: img.naturalHeight }
        this.lowResImageData = this.downscale(this.sourceImageData, PREVIEW_MAX_DIM)
        resolve(this.sourceDimensions)
      }
      img.onerror = reject
      img.src = url
    })
  }

  // Fast preview on main thread using low-res image data
  applyPreviewLowRes(layers: EffectLayer[]) {
    if (!this.lowResImageData || !this.previewCanvas || !this.previewCtx) return

    const result = runPipeline(this.lowResImageData, layers, this.effectFns)
    this.previewCanvas.width = result.width
    this.previewCanvas.height = result.height
    this.previewCtx.putImageData(result, 0, 0)
  }

  // Full resolution render (used for export)
  applyFull(layers: EffectLayer[]): ImageData | null {
    if (!this.sourceImageData) return null
    return runPipeline(this.sourceImageData, layers, this.effectFns)
  }

  getSourceDimensions() {
    return this.sourceDimensions
  }

  getSourceImageData() {
    return this.sourceImageData
  }

  exportToBlob(
    layers: EffectLayer[],
    maxDim: number,
    format: 'image/png' | 'image/jpeg' | 'image/webp',
    quality: number,
    watermark: boolean
  ): Promise<Blob> {
    return new Promise((resolve, reject) => {
      const sourceData = this.sourceImageData
      if (!sourceData) return reject(new Error('No image loaded'))

      let processData = sourceData
      if (maxDim < Math.max(sourceData.width, sourceData.height)) {
        processData = this.downscale(sourceData, maxDim)
      }

      const result = runPipeline(processData, layers, this.effectFns)

      const offscreen = document.createElement('canvas')
      offscreen.width = result.width
      offscreen.height = result.height
      const ctx = offscreen.getContext('2d')!
      ctx.putImageData(result, 0, 0)

      if (watermark) {
        this.drawWatermark(ctx, result.width, result.height)
      }

      offscreen.toBlob(
        (blob) => {
          if (blob) resolve(blob)
          else reject(new Error('Export failed'))
        },
        format,
        quality
      )
    })
  }

  private drawWatermark(ctx: CanvasRenderingContext2D, w: number, h: number) {
    const size = Math.max(12, Math.floor(w * 0.022))
    ctx.save()
    ctx.font = `500 ${size}px "Space Grotesk", sans-serif`
    ctx.fillStyle = 'rgba(255,255,255,0.55)'
    ctx.textAlign = 'right'
    ctx.textBaseline = 'bottom'
    ctx.fillText('glitchd.app', w - size * 0.5, h - size * 0.5)
    ctx.restore()
  }

  private downscale(src: ImageData, maxDim: number): ImageData {
    const scale = Math.min(1, maxDim / Math.max(src.width, src.height))
    const tw = Math.floor(src.width * scale)
    const th = Math.floor(src.height * scale)

    const offscreen = document.createElement('canvas')
    offscreen.width = src.width
    offscreen.height = src.height
    const srcCtx = offscreen.getContext('2d')!
    srcCtx.putImageData(src, 0, 0)

    const dest = document.createElement('canvas')
    dest.width = tw
    dest.height = th
    const destCtx = dest.getContext('2d')!
    destCtx.drawImage(offscreen, 0, 0, tw, th)
    return destCtx.getImageData(0, 0, tw, th)
  }
}
