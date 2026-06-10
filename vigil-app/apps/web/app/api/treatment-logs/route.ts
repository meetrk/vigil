import { NextResponse } from 'next/server'
import { db, treatment_logs, treatment_tasks, zones, isDbConfigured } from '@vigil/db'
import { eq, desc } from 'drizzle-orm'

export async function GET() {
  if (!isDbConfigured) return NextResponse.json([])
  try {
    const rows = await db
      .select({
        id: treatment_logs.id,
        ts: treatment_logs.ts,
        applied_by: treatment_logs.applied_by,
        photo_url: treatment_logs.photo_url,
        product_name: treatment_logs.product_name,
        dose: treatment_logs.dose,
        eppo_code: treatment_logs.eppo_code,
        bbch_stage: treatment_logs.bbch_stage,
        task_id: treatment_logs.task_id,
        zone_id: treatment_logs.zone_id,
        zone_label: zones.label,
        zone_tag_code: zones.tag_code,
        task_pest: treatment_tasks.pest,
        task_product: treatment_tasks.product,
        task_priority: treatment_tasks.priority,
        task_status: treatment_tasks.status,
      })
      .from(treatment_logs)
      .leftJoin(treatment_tasks, eq(treatment_logs.task_id, treatment_tasks.id))
      .leftJoin(zones, eq(treatment_logs.zone_id, zones.id))
      .orderBy(desc(treatment_logs.ts))

    return NextResponse.json(rows)
  } catch (err) {
    console.error('[GET /api/treatment-logs]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
