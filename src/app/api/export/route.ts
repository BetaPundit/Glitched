export const runtime = 'nodejs'

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import sharp from 'sharp'
import { runPipeline } from '@/lib/canvas/pipeline'
import { EFFECT_FNS } from '@/lib/canvas/effects'
import type { EffectLayer } from '@/lib/types/effects'

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: profile } = await supabase
    .from('profiles')
    .select('plan, plan_expires_at')
    .eq('id', user.id)
    .single()

  const isPro =
    profile?.plan === 'pro' &&
    (!profile.plan_expires_at || new Date(profile.plan_expires_at) > new Date())

  if (!isPro) {
    return NextResponse.json({ error: 'Pro plan required' }, { status: 403 })
  }

  const body = await req.json()
  const { imageBase64, layers, targetWidth, targetHeight, format, quality } = body as {
    imageBase64: string
    layers: EffectLayer[]
    targetWidth: number
    targetHeight: number
    format: 'png' | 'jpeg' | 'webp'
    quality: number
  }

  if (targetWidth > 8000 || targetHeight > 8000) {
    return NextResponse.json({ error: 'Dimensions exceed plan limit' }, { status: 422 })
  }

  // Decode base64 image → raw RGBA buffer via Sharp
  const inputBuffer = Buffer.from(imageBase64, 'base64')
  const { data: rgbaData, info } = await sharp(inputBuffer)
    .resize(targetWidth, targetHeight, { fit: 'inside', withoutEnlargement: true })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })

  const w = info.width
  const h = info.height

  // Run the pipeline using Node-compatible ImageData shim
  const imageData = { data: new Uint8ClampedArray(rgbaData), width: w, height: h } as ImageData
  const effectFns = new Map(Object.entries(EFFECT_FNS))
  const result = runPipeline(imageData, layers, effectFns)

  // Encode result back with Sharp
  const outputBuffer = await sharp(Buffer.from(result.data), {
    raw: { width: w, height: h, channels: 4 },
  })
    .toFormat(format, { quality: Math.round(quality * 100) })
    .toBuffer()

  const mimeTypes: Record<string, string> = {
    png: 'image/png',
    jpeg: 'image/jpeg',
    webp: 'image/webp',
  }

  return new NextResponse(new Uint8Array(outputBuffer), {
    headers: {
      'Content-Type': mimeTypes[format] || 'image/png',
      'Content-Disposition': `attachment; filename="glitchd-export.${format}"`,
    },
  })
}
