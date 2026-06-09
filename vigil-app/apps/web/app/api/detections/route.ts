import { NextRequest, NextResponse } from 'next/server'
import { db, detections, isDbConfigured } from '@vigil/db'
import { eq, gte, and } from 'drizzle-orm'

export async function GET(req: NextRequest) {
  if (!isDbConfigured) return NextResponse.json([])
  try {
    const url = new URL(req.url)
    const since = url.searchParams.get('since')
    const zone_id = url.searchParams.get('zone_id')

    const conditions = []
    if (since) conditions.push(gte(detections.ts, new Date(since)))
    if (zone_id) conditions.push(eq(detections.zone_id, zone_id))

    const rows =
      conditions.length > 0
        ? await db
            .select()
            .from(detections)
            .where(conditions.length === 1 ? conditions[0] : and(...conditions))
            .orderBy(detections.ts)
        : await db.select().from(detections).orderBy(detections.ts)

    return NextResponse.json(rows)
  } catch (err) {
    console.error('[GET /api/detections]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  if (!isDbConfigured) return NextResponse.json({ id: crypto.randomUUID(), demo: true }, { status: 201 })
  try {
    const body = await req.json() as {
      zone_id: string
      species: string
      confidence: number
      severity: string
      confirmed_by: string
      photo_url?: string
      voice_note_url?: string
    }

    const { zone_id, species, confidence, severity, confirmed_by, photo_url, voice_note_url } = body

    if (!zone_id || !species || confidence === undefined || !severity || !confirmed_by) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const [row] = await db
      .insert(detections)
      .values({
        zone_id,
        species,
        confidence,
        severity,
        confirmed_by,
        photo_url: photo_url ?? null,
        voice_note_url: voice_note_url ?? null,
      })
      .returning({ id: detections.id })

    // Trigger forecast recompute inline (fire-and-forget, don't await to keep response fast)
    fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'}/api/forecast/compute`, {
      method: 'POST',
    }).catch((e) => console.warn('[forecast recompute trigger]', e))

    return NextResponse.json({ id: row.id }, { status: 201 })
  } catch (err) {
    console.error('[POST /api/detections]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
