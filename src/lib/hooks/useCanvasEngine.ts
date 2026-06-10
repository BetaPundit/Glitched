'use client'

import { useRef, useEffect, useCallback } from 'react'
import { CanvasEngine } from '@/lib/canvas/engine'
import { useEditorStore } from '@/lib/stores/editorStore'

export function useCanvasEngine(canvasRef: React.RefObject<HTMLCanvasElement | null>) {
  const engineRef = useRef<CanvasEngine | null>(null)
  const layers = useEditorStore((s) => s.layers)
  const setDimensions = useEditorStore((s) => s.setSourceDimensions)
  const setSourceImageData = useEditorStore((s) => s.setSourceImageData)

  useEffect(() => {
    engineRef.current = new CanvasEngine()
  }, [])

  useEffect(() => {
    if (canvasRef.current && engineRef.current) {
      engineRef.current.attachPreviewCanvas(canvasRef.current)
    }
  }, [canvasRef])

  // Re-render preview whenever layers change. With zero layers this paints the
  // original image (runPipeline returns the source unchanged), so the canvas is
  // never blank and removing all layers restores the original.
  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.applyPreviewLowRes(layers)
    }
  }, [layers])

  const loadFile = useCallback(async (file: File) => {
    if (!engineRef.current) return
    const dims = await engineRef.current.loadImageFromFile(file)
    setDimensions(dims)
    setSourceImageData(engineRef.current.getSourceImageData())
    engineRef.current.applyPreviewLowRes(useEditorStore.getState().layers)
  }, [setDimensions, setSourceImageData])

  const loadUrl = useCallback(async (url: string) => {
    if (!engineRef.current) return
    const dims = await engineRef.current.loadImageFromUrl(url)
    setDimensions(dims)
    setSourceImageData(engineRef.current.getSourceImageData())
    engineRef.current.applyPreviewLowRes(useEditorStore.getState().layers)
  }, [setDimensions, setSourceImageData])

  const getEngine = useCallback(() => engineRef.current, [])

  return { loadFile, loadUrl, getEngine }
}
