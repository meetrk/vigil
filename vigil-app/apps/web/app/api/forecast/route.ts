import { NextResponse } from 'next/server'
import { db, forecast_snapshots, isDbConfigured } from '@vigil/db'
import { desc } from 'drizzle-orm'

export async function GET() {
  if (!isDbConfigured) return NextResponse.json([])
  try {
    const rows = await db
      .select()
      .from(forecast_snapshots)
      .orderBy(desc(forecast_snapshots.computed_at))

    return NextResponse.json(rows)
  } catch (err) {
    console.error('[GET /api/forecast]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
