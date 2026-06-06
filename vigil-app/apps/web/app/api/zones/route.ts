import { NextRequest, NextResponse } from 'next/server'
import { db, zones } from '@vigil/db'
import { eq } from 'drizzle-orm'

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url)
    const tag_code = url.searchParams.get('tag_code')

    if (!tag_code) {
      return NextResponse.json({ error: 'Missing ?tag_code= param' }, { status: 400 })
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
