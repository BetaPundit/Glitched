export const runtime = 'nodejs'

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const body = await req.json()
  const { imageBase64, layersJson } = body as {
    imageBase64: string
    layersJson: unknown
  }

  if (!imageBase64) {
    return NextResponse.json({ error: 'Missing image' }, { status: 400 })
  }

  // Decode base64 to buffer
  const imageBuffer = Buffer.from(imageBase64.replace(/^data:image\/\w+;base64,/, ''), 'base64')
  const mimeMatch = imageBase64.match(/^data:(image\/\w+);base64,/)
  const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg'
  const ext = mime.split('/')[1]

  // Upload to Supabase Storage
  const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
  const { data: uploadData, error: uploadError } = await supabase.storage
    .from('shares')
    .upload(filename, imageBuffer, { contentType: mime, upsert: false })

  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 500 })
  }

  const { data: { publicUrl } } = supabase.storage.from('shares').getPublicUrl(filename)

  // Insert share record
  const { data: share, error: dbError } = await supabase
    .from('shares')
    .insert({
      user_id: user?.id ?? null,
      result_image_url: publicUrl,
      layers_json: layersJson,
      is_public: true,
    })
    .select('id')
    .single()

  if (dbError) {
    return NextResponse.json({ error: dbError.message }, { status: 500 })
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://glitchd.app'
  return NextResponse.json({ shareId: share.id, shareUrl: `${appUrl}/share/${share.id}` })
}
