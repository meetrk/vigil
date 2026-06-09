import { NextResponse } from 'next/server'
import { db, detections, forecast_snapshots, isDbConfigured } from '@vigil/db'

// ── Logistic-growth model params (PRD Section 7) ─────────────
const K: Record<string, number> = {
  'Botrytis cinerea': 10,
  'Spider Mites': 15,
  Whitefly: 12,
  Aphids: 8,
}
const r: Record<string, number> = {
  'Botrytis cinerea': 0.15,
  'Spider Mites': 0.20,
  Whitefly: 0.18,
  Aphids: 0.22,
}
const SEV_SCORE: Record<string, number> = { low: 1, medium: 3, high: 5 }

function computeEta(N0: number, species: string): number {
  const kk = K[species] ?? 10
  const rr = r[species] ?? 0.15
  if (N0 <= 0) return 999
  if (N0 >= kk) return 0
  // Solve N(t) = K for t:  t = ln((K - N0) / N0) / r
  const t = Math.log((kk - N0) / N0) / rr
  return Math.max(0, Math.round(t))
}

export async function POST() {
  // Demo mode (no DB): nothing to recompute, but report success so the UI can refresh.
  if (!isDbConfigured) return NextResponse.json({ computed: 0, demo: true })
  try {
    // Pull all detections
    const allDetections = await db.select().from(detections)

    // Aggregate severity scores per (zone_id, species)
    const scoreMap = new Map<string, number>()
    for (const d of allDetections) {
      const key = `${d.zone_id}::${d.species}`
      scoreMap.set(key, (scoreMap.get(key) ?? 0) + (SEV_SCORE[d.severity] ?? 1))
    }

    // Upsert forecast_snapshots for each zone+species combo
    const now = new Date()
    const upserts = Array.from(scoreMap.entries()).map(([key, N0]) => {
      const [zone_id, species] = key.split('::')
      return {
        zone_id,
        species,
        threshold_eta: computeEta(N0, species),
        computed_at: now,
      }
    })

    if (upserts.length > 0) {
      // Delete stale snapshots for the affected zone+species pairs and re-insert
      // (Drizzle neon-http doesn't support onConflictDoUpdate without a unique constraint;
      //  we use delete+insert for simplicity in demo mode)
      await db.delete(forecast_snapshots)
      await db.insert(forecast_snapshots).values(upserts)
    }

    return NextResponse.json({ computed: upserts.length }, { status: 200 })
  } catch (err) {
    console.error('[POST /api/forecast/compute]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
