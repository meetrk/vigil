/**
 * Vigil seed script — populates demo data for a single farm
 * Run: npx tsx packages/db/seed.ts
 *
 * Zone layout: 18 rows × 3 column segments (Row 1.1–Row 18.3, 54 total).
 * Each row shares the Forecast heatmap's vertical geometry (y=3+row*5.2, h=3.8);
 * segments split the width across 3 columns with 1.5% gaps.
 *
 * Risk distribution (30-day window, score = min(100, Σ weight×10)):
 *   HIGH  (≥70): Row 1.2  score=80 (1 high + 1 med = 8×10)
 *                Row 4.1  score=80 (1 high + 1 med = 8×10)
 *                Row 6.3  score=70 (1 high + 2 low = 7×10, boundary)
 *   MED   (≥40): Row 2.2  score=50 (1 high = 5×10)
 *                Row 9.1  score=40 (1 med + 1 low = 4×10, boundary)
 *                Row 12.3 score=60 (1 high + 1 low = 6×10)
 *   LOW   (<40): Row 3.1, Row 5.2 score=10 (1 low each)
 *                All other segments: score=0 (no detections)
 */
import 'dotenv/config'
import { db } from './client'
import { sql } from 'drizzle-orm'
import {
  farms,
  users,
  greenhouses,
  zones,
  detections,
  treatment_tasks,
  treatment_logs,
  forecast_snapshots,
  pesticide_inventory,
} from './schema'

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
  const t = Math.log((kk - N0) / N0) / rr
  return Math.max(0, Math.round(t))
}

function daysAgo(days: number): Date {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000)
}

async function seed() {
  console.log('🌱  Seeding Vigil demo data…')

  await db.execute(sql`TRUNCATE forecast_snapshots, treatment_logs, treatment_tasks, detections, pesticide_inventory, zones, greenhouses, users, farms RESTART IDENTITY CASCADE`)
  console.log('  ✓ Cleared existing data')

  const [farm] = await db.insert(farms).values({ name: 'Greenhouse Demo Farm' }).returning()
  console.log('  ✓ Farm:', farm.id)

  const [leader, anna, boris] = await db
    .insert(users)
    .values([
      { role: 'leader', farm_id: farm.id },
      { role: 'worker', farm_id: farm.id },
      { role: 'worker', farm_id: farm.id },
    ])
    .returning()
  console.log('  ✓ Users:', leader.id, anna.id, boris.id)

  const [gh] = await db
    .insert(greenhouses)
    .values({ farm_id: farm.id, name: 'Greenhouse A' })
    .returning()
  console.log('  ✓ Greenhouse:', gh.id)

  // ── Zones — 18 rows × 3 column segments (Row 1.1 … Row 18.3) ──────
  // Rows keep the Forecast heatmap's vertical geometry (y=3+row*5.2, h=3.8);
  // each row is split into 3 segments across the width so the plan reads as columns.
  const SEG_GAP = 1.5
  const SEG_W = (92 - SEG_GAP * 2) / 3 // ≈ 29.67
  const zoneValues = Array.from({ length: 18 * 3 }, (_, i) => {
    const row = Math.floor(i / 3) + 1
    const seg = (i % 3) + 1
    return {
      greenhouse_id: gh.id,
      tag_code: `VIGIL-ROW-${String(row).padStart(2, '0')}-${seg}`,
      label: `Row ${row}.${seg}`,
      x: 4 + (seg - 1) * (SEG_W + SEG_GAP),
      y: 3 + (row - 1) * 5.2,
      w: SEG_W,
      h: 3.8,
      assigned_to: row <= 3 ? 'Meet' : null,
    }
  })

  const insertedZones = await db.insert(zones).values(zoneValues).returning()
  console.log('  ✓ Zones:', insertedZones.length)

  const zByLabel = Object.fromEntries(insertedZones.map((z) => [z.label, z]))

  // ── Detections — explicit timestamps spread over last 30 days ─────
  // Each segment's intended score is annotated above. ts values chosen so the
  // 30-day scatter chart in the detail panel shows believable history.
  const detectionData: Array<{
    zone_id: string; confirmed_by: string; species: string
    confidence: number; severity: string
    photo_url: null; voice_note_url: null; ts: Date
  }> = [
    // Row 1.2 → score 80 HIGH (high=5, med=3 → total 8 → 80)
    { zone_id: zByLabel['Row 1.2'].id, confirmed_by: 'Anna K.', species: 'Botrytis cinerea', confidence: 0.91, severity: 'high', photo_url: null, voice_note_url: null, ts: daysAgo(2) },
    { zone_id: zByLabel['Row 1.2'].id, confirmed_by: 'Boris M.', species: 'Botrytis cinerea', confidence: 0.84, severity: 'medium', photo_url: null, voice_note_url: null, ts: daysAgo(8) },
    // Row 4.1 → score 80 HIGH (high=5, med=3 → 8 → 80)
    { zone_id: zByLabel['Row 4.1'].id, confirmed_by: 'Anna K.', species: 'Spider Mites', confidence: 0.93, severity: 'high', photo_url: null, voice_note_url: null, ts: daysAgo(1) },
    { zone_id: zByLabel['Row 4.1'].id, confirmed_by: 'Boris M.', species: 'Aphids', confidence: 0.87, severity: 'medium', photo_url: null, voice_note_url: null, ts: daysAgo(5) },
    // Row 6.3 → score 70 HIGH boundary (high=5, low=1, low=1 → 7 → 70)
    { zone_id: zByLabel['Row 6.3'].id, confirmed_by: 'Anna K.', species: 'Spider Mites', confidence: 0.88, severity: 'high', photo_url: null, voice_note_url: null, ts: daysAgo(3) },
    { zone_id: zByLabel['Row 6.3'].id, confirmed_by: 'Boris M.', species: 'Whitefly', confidence: 0.72, severity: 'low', photo_url: null, voice_note_url: null, ts: daysAgo(10) },
    { zone_id: zByLabel['Row 6.3'].id, confirmed_by: 'Anna K.', species: 'Aphids', confidence: 0.75, severity: 'low', photo_url: null, voice_note_url: null, ts: daysAgo(15) },
    // Row 2.2 → score 50 MED (high=5 → 50)
    { zone_id: zByLabel['Row 2.2'].id, confirmed_by: 'Boris M.', species: 'Whitefly', confidence: 0.79, severity: 'high', photo_url: null, voice_note_url: null, ts: daysAgo(4) },
    // Row 9.1 → score 40 MED boundary (med=3, low=1 → 4 → 40)
    { zone_id: zByLabel['Row 9.1'].id, confirmed_by: 'Anna K.', species: 'Spider Mites', confidence: 0.82, severity: 'medium', photo_url: null, voice_note_url: null, ts: daysAgo(6) },
    { zone_id: zByLabel['Row 9.1'].id, confirmed_by: 'Boris M.', species: 'Spider Mites', confidence: 0.76, severity: 'low', photo_url: null, voice_note_url: null, ts: daysAgo(20) },
    // Row 12.3 → score 60 MED (high=5, low=1 → 6 → 60)
    { zone_id: zByLabel['Row 12.3'].id, confirmed_by: 'Boris M.', species: 'Botrytis cinerea', confidence: 0.96, severity: 'high', photo_url: null, voice_note_url: null, ts: daysAgo(7) },
    { zone_id: zByLabel['Row 12.3'].id, confirmed_by: 'Anna K.', species: 'Aphids', confidence: 0.68, severity: 'low', photo_url: null, voice_note_url: null, ts: daysAgo(22) },
    // Row 3.1 → score 10 LOW (low=1 → 10)
    { zone_id: zByLabel['Row 3.1'].id, confirmed_by: 'Boris M.', species: 'Whitefly', confidence: 0.71, severity: 'low', photo_url: null, voice_note_url: null, ts: daysAgo(12) },
    // Row 5.2 → score 10 LOW (low=1 → 10)
    { zone_id: zByLabel['Row 5.2'].id, confirmed_by: 'Anna K.', species: 'Botrytis cinerea', confidence: 0.69, severity: 'low', photo_url: null, voice_note_url: null, ts: daysAgo(18) },
    // All other segments → 0 detections → score 0 (clear)
  ]

  await db.insert(detections).values(detectionData)
  console.log('  ✓ Detections:', detectionData.length)

  // ── Treatment Tasks — urgent tasks on high-risk segments ──────────────
  const taskData = [
    {
      zone_id: zByLabel['Row 1.2'].id, assigned_to: 'Anna K.', assigned_by: 'Farm Leader',
      pest: 'Botrytis cinerea', product: 'Fungicide spray', priority: 'urgent', status: 'pending',
    },
    {
      zone_id: zByLabel['Row 4.1'].id, assigned_to: 'Boris M.', assigned_by: 'Farm Leader',
      pest: 'Spider Mites', product: 'Biocontrol release', priority: 'urgent', status: 'pending',
    },
    {
      zone_id: zByLabel['Row 6.3'].id, assigned_to: 'Anna K.', assigned_by: 'Farm Leader',
      pest: 'Spider Mites', product: 'Insecticidal soap', priority: 'normal', status: 'in_progress',
    },
    {
      zone_id: zByLabel['Row 2.2'].id, assigned_to: 'Boris M.', assigned_by: 'Farm Leader',
      pest: 'Whitefly', product: 'Sticky traps', priority: 'normal', status: 'completed',
    },
  ]

  const insertedTasks = await db.insert(treatment_tasks).values(taskData).returning()
  console.log('  ✓ Treatment tasks:', insertedTasks.length)

  const completedTasks = insertedTasks.filter((t) => t.status === 'completed')
  const recentlyAppliedTasks = insertedTasks.slice(0, 2)

  const logSeedRows = [
    ...completedTasks.map((t) => ({
      task_id: t.id, applied_by: t.assigned_to, zone_id: t.zone_id,
      photo_url: null, product_name: t.product, dose: '3 mL/L',
      eppo_code: t.pest === 'Botrytis cinerea' ? 'BOTRCI' : t.pest === 'Spider Mites' ? 'TETRUR' : t.pest === 'Whitefly' ? 'TRIAVA' : 'APHIGO',
      bbch_stage: '65',
    })),
    ...recentlyAppliedTasks.map((t) => ({
      task_id: t.id, applied_by: t.assigned_to, zone_id: t.zone_id,
      photo_url: null, product_name: t.product, dose: '2.5 mL/L',
      eppo_code: t.pest === 'Botrytis cinerea' ? 'BOTRCI' : t.pest === 'Spider Mites' ? 'TETRUR' : t.pest === 'Whitefly' ? 'TRIAVA' : 'APHIGO',
      bbch_stage: '63',
    })),
  ]

  if (logSeedRows.length > 0) {
    await db.insert(treatment_logs).values(logSeedRows)
    console.log('  ✓ Treatment logs:', logSeedRows.length)
  }

  // ── Forecast Snapshots ─────────────────────────────────────────────
  const scoreMap: Record<string, Record<string, number>> = {}
  for (const d of detectionData) {
    if (!scoreMap[d.zone_id]) scoreMap[d.zone_id] = {}
    scoreMap[d.zone_id][d.species] = (scoreMap[d.zone_id][d.species] ?? 0) + SEV_SCORE[d.severity]
  }

  const snapshotValues: Array<{ zone_id: string; species: string; threshold_eta: number }> = []
  for (const [zoneId, speciesMap] of Object.entries(scoreMap)) {
    for (const [species, N0] of Object.entries(speciesMap)) {
      snapshotValues.push({ zone_id: zoneId, species, threshold_eta: computeEta(N0, species) })
    }
  }

  await db.insert(forecast_snapshots).values(snapshotValues)
  console.log('  ✓ Forecast snapshots:', snapshotValues.length)

  // ── Pesticide inventory ─────────────────────────────────────────────
  const dayMs = 24 * 60 * 60 * 1000
  const now = Date.now()
  const inventoryRows = [
    {
      name: 'Mancozeb 80 WP', chemical: 'Mancozeb', target: 'Botrytis cinerea',
      category: 'Fungicide', unit: 'L', used: 42, limit_amount: 60, price: 8.4,
      last_applied_at: new Date(now - 2 * 60 * 60 * 1000),
      last_applied_zone_id: zByLabel['Row 1.2'].id,
    },
    {
      name: 'Abamectin 1.8 EC', chemical: 'Abamectin', target: 'Spider Mites',
      category: 'Acaricide', unit: 'L', used: 18.5, limit_amount: 20, price: 21.0,
      last_applied_at: new Date(now - 2 * dayMs),
      last_applied_zone_id: zByLabel['Row 4.1'].id,
    },
    {
      name: 'Imidacloprid 200 SL', chemical: 'Imidacloprid', target: 'Whitefly',
      category: 'Insecticide', unit: 'L', used: 9, limit_amount: 25, price: 15.5,
      last_applied_at: new Date(now - 5 * dayMs),
      last_applied_zone_id: zByLabel['Row 2.2'].id,
    },
    {
      name: 'Insecticidal Soap', chemical: 'Potassium salts', target: 'Aphids',
      category: 'Biocontrol', unit: 'L', used: 30, limit_amount: 100, price: 4.2,
      last_applied_at: new Date(now - dayMs),
      last_applied_zone_id: zByLabel['Row 6.3'].id,
    },
  ]
  await db.insert(pesticide_inventory).values(inventoryRows)
  console.log('  ✓ Pesticide inventory:', inventoryRows.length)

  console.log('\n✅  Seed complete.')
  process.exit(0)
}

seed().catch((err) => {
  console.error(err)
  process.exit(1)
})
