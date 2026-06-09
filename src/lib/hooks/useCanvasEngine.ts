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

  // Re-render preview whenever layers change
  useEffect(() => {
    if (engineRef.current && layers.length > 0) {
      engineRef.current.applyPreviewLowRes(layers)
    }
  }, [layers])

  const loadFile = useCallback(async (file: File) => {
    if (!engineRef.current) return
    const dims = await engineRef.current.loadImageFromFile(file)
    setDimensions(dims)
    setSourceImageData(engineRef.current.getSourceImageData())
    const store = useEditorStore.getState()
    if (store.layers.length > 0) {
      engineRef.current.applyPreviewLowRes(store.layers)
    }
  }, [setDimensions, setSourceImageData])

  const loadUrl = useCallback(async (url: string) => {
    if (!engineRef.current) return
    const dims = await engineRef.current.loadImageFromUrl(url)
    setDimensions(dims)
    setSourceImageData(engineRef.current.getSourceImageData())
    const store = useEditorStore.getState()
    if (store.layers.length > 0) {
      engineRef.current.applyPreviewLowRes(store.layers)
    }
  }, [setDimensions, setSourceImageData])

  const getEngine = useCallback(() => engineRef.current, [])

  return { loadFile, loadUrl, getEngine }
}
