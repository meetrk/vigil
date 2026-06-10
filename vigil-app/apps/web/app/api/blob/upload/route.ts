import { NextRequest, NextResponse } from 'next/server'
import { put } from '@vercel/blob'

const ALLOWED_FOLDERS = new Set(['detections/photos', 'detections/voice', 'tasks/logs'])
const MAX_BYTES = 8 * 1024 * 1024

export async function POST(req: NextRequest) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return NextResponse.json({ error: 'Blob storage not configured' }, { status: 503 })
  }
  try {
    const form = await req.formData()
    const file = form.get('file') as File | null
    const folder = String(form.get('folder') ?? '')

    if (!file) return NextResponse.json({ error: 'Missing file' }, { status: 400 })
    if (!ALLOWED_FOLDERS.has(folder)) {
      return NextResponse.json({ error: 'Invalid folder' }, { status: 400 })
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: 'File too large' }, { status: 413 })
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]+/g, '_').slice(-80) || 'upload'
    const key = `${folder}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}-${safeName}`

    const blob = await put(key, file, {
      access: 'private',
      contentType: file.type || 'application/octet-stream',
      addRandomSuffix: false,
    })

    // Return a proxied URL so authenticated reads happen server-side.
    // Stored in DB → directly usable in <img src=…> and <audio src=…>.
    const proxyUrl = `/api/blob/get?pathname=${encodeURIComponent(blob.pathname)}`
    return NextResponse.json({ url: proxyUrl, pathname: blob.pathname, rawUrl: blob.url })
  } catch (err) {
    console.error('[POST /api/blob/upload]', err)
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 })
  }
}
