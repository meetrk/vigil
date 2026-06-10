import { NextRequest, NextResponse } from 'next/server'
import { get } from '@vercel/blob'

const ALLOWED_PREFIXES = ['detections/photos/', 'detections/voice/', 'tasks/logs/']

export async function GET(req: NextRequest) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return NextResponse.json({ error: 'Blob storage not configured' }, { status: 503 })
  }
  const url = new URL(req.url)
  const pathname = url.searchParams.get('pathname')
  if (!pathname) return NextResponse.json({ error: 'Missing pathname' }, { status: 400 })

  // Only allow reads inside known folders so this isn't an open file fetch.
  if (!ALLOWED_PREFIXES.some((p) => pathname.startsWith(p))) {
    return NextResponse.json({ error: 'Forbidden pathname' }, { status: 403 })
  }

  try {
    const result = await get(pathname, { access: 'private' })
    if (!result || result.statusCode !== 200) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    const respHeaders = new Headers()
    const contentType = result.headers.get('content-type') ?? result.blob.contentType ?? 'application/octet-stream'
    respHeaders.set('Content-Type', contentType)
    respHeaders.set('Cache-Control', 'private, max-age=600')

    return new Response(result.stream, { headers: respHeaders })
  } catch (err) {
    console.error('[GET /api/blob/get]', err)
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }
}
