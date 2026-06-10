import { NextResponse } from 'next/server'
import {
  db,
  pesticide_inventory,
  zones,
  treatment_logs,
  isDbConfigured,
} from '@vigil/db'
import { eq, desc, gte } from 'drizzle-orm'

export interface InputsResponse {
  pesticides: Array<{
    id: string
    name: string
    chemical: string
    target: string
    category: string
    unit: string
    used: number
    limit: number
    price: number
    last_applied_label: string | null
  }>
  spendSeries: { weeks: string[]; values: number[] }
}

export async function GET() {
  if (!isDbConfigured) return NextResponse.json({ pesticides: [], spendSeries: { weeks: [], values: [] } } satisfies InputsResponse)
  try {
    const [rows, logs] = await Promise.all([
      db
        .select({
          id: pesticide_inventory.id,
          name: pesticide_inventory.name,
          chemical: pesticide_inventory.chemical,
          target: pesticide_inventory.target,
          category: pesticide_inventory.category,
          unit: pesticide_inventory.unit,
          used: pesticide_inventory.used,
          limit: pesticide_inventory.limit_amount,
          price: pesticide_inventory.price,
          last_applied_at: pesticide_inventory.last_applied_at,
          last_zone_label: zones.label,
        })
        .from(pesticide_inventory)
        .leftJoin(zones, eq(pesticide_inventory.last_applied_zone_id, zones.id))
        .orderBy(desc(pesticide_inventory.used)),
      db
        .select({ ts: treatment_logs.ts })
        .from(treatment_logs)
        .where(gte(treatment_logs.ts, new Date(Date.now() - 6 * 7 * 24 * 60 * 60 * 1000))),
    ])

    const pesticides = rows.map((r) => {
      let label: string | null = null
      if (r.last_applied_at) {
        const age = Date.now() - new Date(r.last_applied_at).getTime()
        const dayMs = 24 * 60 * 60 * 1000
        const rel =
          age < dayMs
            ? 'Today'
            : age < 2 * dayMs
              ? 'Yesterday'
              : `${Math.floor(age / dayMs)} d ago`
        label = r.last_zone_label ? `${rel}, ${r.last_zone_label}` : rel
      }
      return {
        id: r.id,
        name: r.name,
        chemical: r.chemical,
        target: r.target,
        category: r.category,
        unit: r.unit,
        used: Number(r.used) || 0,
        limit: Number(r.limit) || 0,
        price: Number(r.price) || 0,
        last_applied_label: label,
      }
    })

    const priceByName = new Map(pesticides.map((p) => [p.name, p.price]))

    // Spend per ISO-week — last 6 weeks ending this week.
    const weeks: string[] = []
    const values: number[] = []
    const now = Date.now()
    const weekMs = 7 * 24 * 60 * 60 * 1000
    for (let i = 5; i >= 0; i--) {
      weeks.push(`W${6 - i}`)
      const start = now - (i + 1) * weekMs
      const end = now - i * weekMs
      // Use number of logs * avg price as a rough estimate, since logs don't
      // currently store a dose amount we can multiply by price.
      let spend = 0
      for (const l of logs) {
        const t = new Date(l.ts).getTime()
        if (t >= start && t < end) {
          spend += 50 // placeholder dose-cost per application
        }
      }
      values.push(spend)
    }

    return NextResponse.json({ pesticides, spendSeries: { weeks, values } } satisfies InputsResponse)
  } catch (err) {
    console.error('[GET /api/inputs]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
