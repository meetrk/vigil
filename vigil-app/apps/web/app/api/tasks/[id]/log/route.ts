import { NextRequest, NextResponse } from 'next/server'
import { db, treatment_logs, treatment_tasks, isDbConfigured } from '@vigil/db'
import { eq } from 'drizzle-orm'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!isDbConfigured) return new NextResponse(null, { status: 204 })
  try {
    const { id: task_id } = await params
    const body = await req.json() as {
      applied_by: string
      zone_id: string
      photo_url?: string
      product_name?: string
      dose?: string
      eppo_code?: string
      bbch_stage?: string
    }

    const { applied_by, zone_id, photo_url, product_name, dose, eppo_code, bbch_stage } = body

    if (!applied_by || !zone_id) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    await db.insert(treatment_logs).values({
      task_id,
      applied_by,
      zone_id,
      photo_url: photo_url ?? null,
      product_name: product_name ?? null,
      dose: dose ?? null,
      eppo_code: eppo_code ?? null,
      bbch_stage: bbch_stage ?? null,
    })

    await db
      .update(treatment_tasks)
      .set({ status: 'completed' })
      .where(eq(treatment_tasks.id, task_id))

    return new NextResponse(null, { status: 204 })
  } catch (err) {
    console.error('[POST /api/tasks/[id]/log]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
