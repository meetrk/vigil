import { NextRequest, NextResponse } from 'next/server'
import { db, treatment_tasks, isDbConfigured } from '@vigil/db'
import { eq } from 'drizzle-orm'

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!isDbConfigured) return new NextResponse(null, { status: 204 })
  try {
    const { id } = await params
    const body = await req.json() as { status: string }

    if (!body.status) {
      return NextResponse.json({ error: 'Missing status field' }, { status: 400 })
    }

    const valid = ['pending', 'in_progress', 'completed']
    if (!valid.includes(body.status)) {
      return NextResponse.json(
        { error: `status must be one of: ${valid.join(', ')}` },
        { status: 400 },
      )
    }

    await db
      .update(treatment_tasks)
      .set({ status: body.status })
      .where(eq(treatment_tasks.id, id))

    return new NextResponse(null, { status: 204 })
  } catch (err) {
    console.error('[PATCH /api/tasks/[id]]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
