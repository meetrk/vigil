import { NextRequest, NextResponse } from 'next/server'
import { db, zones, isDbConfigured } from '@vigil/db'
import { eq } from 'drizzle-orm'

export async function GET(req: NextRequest) {
  // Demo mode: return no zones so the dashboard falls back to its built-in demo layout.
  if (!isDbConfigured) return NextResponse.json([])
  try {
    const url = new URL(req.url)
    const tag_code = url.searchParams.get('tag_code')

    // If no tag_code provided, return all zones (used by dashboard)
    if (!tag_code) {
      const allZones = await db.select().from(zones)
      return NextResponse.json(allZones)
    }

    const [zone] = await db
      .select()
      .from(zones)
      .where(eq(zones.tag_code, tag_code))
      .limit(1)

    if (!zone) {
      return NextResponse.json({ error: 'Zone not found' }, { status: 404 })
    }

    return NextResponse.json(zone)
  } catch (err) {
    console.error('[GET /api/zones]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
