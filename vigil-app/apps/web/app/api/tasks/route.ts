import { NextRequest, NextResponse } from 'next/server'
import { db, treatment_tasks, isDbConfigured } from '@vigil/db'
import { eq } from 'drizzle-orm'

export async function GET(req: NextRequest) {
  if (!isDbConfigured) return NextResponse.json([])
  try {
    const url = new URL(req.url)
    const assigned_to = url.searchParams.get('assigned_to')

    const rows = assigned_to
      ? await db
          .select()
          .from(treatment_tasks)
          .where(eq(treatment_tasks.assigned_to, assigned_to))
      : await db.select().from(treatment_tasks)

    return NextResponse.json(rows)
  } catch (err) {
    console.error('[GET /api/tasks]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  // Demo mode (no DB): acknowledge the assignment so the composer flow completes.
  if (!isDbConfigured) return NextResponse.json({ id: crypto.randomUUID(), demo: true }, { status: 201 })
  try {
    const body = await req.json() as {
      zone_id: string
      pest: string
      product: string
      assigned_to: string
      assigned_by: string
      priority: string
    }

    const { zone_id, pest, product, assigned_to, assigned_by, priority } = body

    if (!zone_id || !pest || !product || !assigned_to || !assigned_by || !priority) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const [row] = await db
      .insert(treatment_tasks)
      .values({ zone_id, pest, product, assigned_to, assigned_by, priority })
      .returning({ id: treatment_tasks.id })

    return NextResponse.json({ id: row.id }, { status: 201 })
  } catch (err) {
    console.error('[POST /api/tasks]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
