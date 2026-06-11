/**
 * Vigil seed script — populates demo data for a single farm
 * Run: npx tsx packages/db/seed.ts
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

// ── Logistic growth helper (same as the forecast route) ──────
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
  // t = ln((K - N0) / N0) / r  →  days until N(t) = K
  const t = Math.log((kk - N0) / N0) / rr
  return Math.max(0, Math.round(t))
}

async function seed() {
  console.log('🌱  Seeding Vigil demo data…')

  // ── Wipe existing demo data ──────────────────────────────────
  await db.execute(sql`TRUNCATE forecast_snapshots, treatment_logs, treatment_tasks, detections, pesticide_inventory, zones, greenhouses, users, farms RESTART IDENTITY CASCADE`)
  console.log('  ✓ Cleared existing data')

  // ── Farm ────────────────────────────────────────────────────
  const [farm] = await db
    .insert(farms)
    .values({ name: 'Greenhouse Demo Farm' })
    .returning()
  console.log('  ✓ Farm:', farm.id)

  // ── Users ───────────────────────────────────────────────────
  const [leader, anna, boris] = await db
    .insert(users)
    .values([
      { role: 'leader', farm_id: farm.id },
      { role: 'worker', farm_id: farm.id },
      { role: 'worker', farm_id: farm.id },
    ])
    .returning()
  console.log('  ✓ Users:', leader.id, anna.id, boris.id)

  // ── Greenhouse ──────────────────────────────────────────────
  const [gh] = await db
    .insert(greenhouses)
    .values({ farm_id: farm.id, name: 'Greenhouse A' })
    .returning()
  console.log('  ✓ Greenhouse:', gh.id)

  // ── Zones — 12 rows in a 3-column grid ──────────────────────
  // Each zone: 30% wide, 8% tall, 3 columns, 4 rows of zones
  // col gaps: 5% left margin, 5% between cols
  // row gaps: 5% top margin, 3% between rows
  const zoneValues: Array<{
    greenhouse_id: string
    tag_code: string
    label: string
    x: number
    y: number
    w: number
    h: number
  }> = []

  for (let i = 0; i < 12; i++) {
    const col = i % 3
    const row = Math.floor(i / 3)
    const num = String(i + 1).padStart(2, '0')
    zoneValues.push({
      greenhouse_id: gh.id,
      tag_code: `VIGIL-ROW-${num}`,
      label: `Row ${i + 1}`,
      x: 5 + col * 33,        // 5%, 38%, 71%
      y: 5 + row * 12,         // 5%, 17%, 29%, 41%
      w: 30,
      h: 8,
    })
  }

  const insertedZones = await db.insert(zones).values(zoneValues).returning()
  console.log('  ✓ Zones:', insertedZones.length)

  const zById = Object.fromEntries(insertedZones.map((z) => [z.label, z]))

  // ── Detections — 15 spread across zones ─────────────────────
  const detectionData: Array<{
    zone_id: string
    confirmed_by: string
    species: string
    confidence: number
    severity: string
    photo_url: string | null
    voice_note_url: string | null
  }> = [
    { zone_id: zById['Row 1'].id, confirmed_by: 'Anna K.', species: 'Botrytis cinerea', confidence: 0.91, severity: 'high', photo_url: null, voice_note_url: null },
    { zone_id: zById['Row 1'].id, confirmed_by: 'Boris M.', species: 'Botrytis cinerea', confidence: 0.88, severity: 'medium', photo_url: null, voice_note_url: null },
    { zone_id: zById['Row 2'].id, confirmed_by: 'Anna K.', species: 'Spider Mites', confidence: 0.79, severity: 'low', photo_url: null, voice_note_url: null },
    { zone_id: zById['Row 3'].id, confirmed_by: 'Boris M.', species: 'Whitefly', confidence: 0.85, severity: 'medium', photo_url: null, voice_note_url: null },
    { zone_id: zById['Row 4'].id, confirmed_by: 'Anna K.', species: 'Aphids', confidence: 0.93, severity: 'high', photo_url: null, voice_note_url: null },
    { zone_id: zById['Row 5'].id, confirmed_by: 'Boris M.', species: 'Botrytis cinerea', confidence: 0.72, severity: 'low', photo_url: null, voice_note_url: null },
    { zone_id: zById['Row 6'].id, confirmed_by: 'Anna K.', species: 'Spider Mites', confidence: 0.88, severity: 'high', photo_url: null, voice_note_url: null },
    { zone_id: zById['Row 7'].id, confirmed_by: 'Boris M.', species: 'Whitefly', confidence: 0.76, severity: 'medium', photo_url: null, voice_note_url: null },
    { zone_id: zById['Row 8'].id, confirmed_by: 'Anna K.', species: 'Aphids', confidence: 0.81, severity: 'low', photo_url: null, voice_note_url: null },
    { zone_id: zById['Row 9'].id, confirmed_by: 'Boris M.', species: 'Spider Mites', confidence: 0.94, severity: 'high', photo_url: null, voice_note_url: null },
    { zone_id: zById['Row 9'].id, confirmed_by: 'Anna K.', species: 'Spider Mites', confidence: 0.87, severity: 'high', photo_url: null, voice_note_url: null },
    { zone_id: zById['Row 10'].id, confirmed_by: 'Boris M.', species: 'Botrytis cinerea', confidence: 0.83, severity: 'medium', photo_url: null, voice_note_url: null },
    { zone_id: zById['Row 11'].id, confirmed_by: 'Anna K.', species: 'Whitefly', confidence: 0.77, severity: 'low', photo_url: null, voice_note_url: null },
    { zone_id: zById['Row 12'].id, confirmed_by: 'Boris M.', species: 'Botrytis cinerea', confidence: 0.96, severity: 'high', photo_url: null, voice_note_url: null },
    { zone_id: zById['Row 12'].id, confirmed_by: 'Anna K.', species: 'Aphids', confidence: 0.68, severity: 'medium', photo_url: null, voice_note_url: null },
  ]

  await db.insert(detections).values(detectionData)
  console.log('  ✓ Detections:', detectionData.length)

  // ── Treatment Tasks ──────────────────────────────────────────
  const taskData = [
    {
      zone_id: zById['Row 12'].id,
      assigned_to: 'Anna K.',
      assigned_by: 'Farm Leader',
      pest: 'Botrytis cinerea',
      product: 'Fungicide spray',
      priority: 'urgent',
      status: 'pending',
    },
    {
      zone_id: zById['Row 9'].id,
      assigned_to: 'Boris M.',
      assigned_by: 'Farm Leader',
      pest: 'Spider Mites',
      product: 'Biocontrol release',
      priority: 'urgent',
      status: 'pending',
    },
    {
      zone_id: zById['Row 4'].id,
      assigned_to: 'Anna K.',
      assigned_by: 'Farm Leader',
      pest: 'Aphids',
      product: 'Insecticidal soap',
      priority: 'normal',
      status: 'in_progress',
    },
    {
      zone_id: zById['Row 2'].id,
      assigned_to: 'Boris M.',
      assigned_by: 'Farm Leader',
      pest: 'Spider Mites',
      product: 'Sticky traps',
      priority: 'normal',
      status: 'completed',
    },
  ]

  const insertedTasks = await db.insert(treatment_tasks).values(taskData).returning()
  console.log('  ✓ Treatment tasks:', insertedTasks.length)

  // ── Treatment Logs — one log per completed task, plus a couple of recent ones ──
  const completedTasks = insertedTasks.filter((t) => t.status === 'completed')
  const recentlyAppliedTasks = insertedTasks.slice(0, 2) // also log against the urgent pending tasks for demo

  const logSeedRows = [
    ...completedTasks.map((t) => ({
      task_id: t.id,
      applied_by: t.assigned_to,
      zone_id: t.zone_id,
      photo_url: null,
      product_name: t.product,
      dose: '3 mL/L',
      eppo_code: t.pest === 'Botrytis cinerea' ? 'BOTRCI' : t.pest === 'Spider Mites' ? 'TETRUR' : t.pest === 'Whitefly' ? 'TRIAVA' : 'APHIGO',
      bbch_stage: '65',
    })),
    ...recentlyAppliedTasks.map((t) => ({
      task_id: t.id,
      applied_by: t.assigned_to,
      zone_id: t.zone_id,
      photo_url: null,
      product_name: t.product,
      dose: '2.5 mL/L',
      eppo_code: t.pest === 'Botrytis cinerea' ? 'BOTRCI' : t.pest === 'Spider Mites' ? 'TETRUR' : t.pest === 'Whitefly' ? 'TRIAVA' : 'APHIGO',
      bbch_stage: '63',
    })),
  ]

  if (logSeedRows.length > 0) {
    await db.insert(treatment_logs).values(logSeedRows)
    console.log('  ✓ Treatment logs:', logSeedRows.length)
  }

  // ── Forecast Snapshots — logistic growth per zone+species ────
  // Aggregate severity scores per zone per species from our seed detections
  const scoreMap: Record<string, Record<string, number>> = {}
  for (const d of detectionData) {
    if (!scoreMap[d.zone_id]) scoreMap[d.zone_id] = {}
    scoreMap[d.zone_id][d.species] =
      (scoreMap[d.zone_id][d.species] ?? 0) + SEV_SCORE[d.severity]
  }

  const snapshotValues: Array<{
    zone_id: string
    species: string
    threshold_eta: number
  }> = []

  for (const [zoneId, speciesMap] of Object.entries(scoreMap)) {
    for (const [species, N0] of Object.entries(speciesMap)) {
      snapshotValues.push({
        zone_id: zoneId,
        species,
        threshold_eta: computeEta(N0, species),
      })
    }
  }

  await db.insert(forecast_snapshots).values(snapshotValues)
  console.log('  ✓ Forecast snapshots:', snapshotValues.length)

  // ── Pesticide inventory — 4 products ───────────────────────────
  const dayMs = 24 * 60 * 60 * 1000
  const now = Date.now()
  const inventoryRows = [
    {
      name: 'Mancozeb 80 WP', chemical: 'Mancozeb', target: 'Botrytis cinerea',
      category: 'Fungicide', unit: 'L', used: 42, limit_amount: 60, price: 8.4,
      last_applied_at: new Date(now - 2 * 60 * 60 * 1000),
      last_applied_zone_id: zById['Row 12'].id,
    },
    {
      name: 'Abamectin 1.8 EC', chemical: 'Abamectin', target: 'Spider Mites',
      category: 'Acaricide', unit: 'L', used: 18.5, limit_amount: 20, price: 21.0,
      last_applied_at: new Date(now - 2 * dayMs),
      last_applied_zone_id: zById['Row 9'].id,
    },
    {
      name: 'Imidacloprid 200 SL', chemical: 'Imidacloprid', target: 'Whitefly',
      category: 'Insecticide', unit: 'L', used: 9, limit_amount: 25, price: 15.5,
      last_applied_at: new Date(now - 5 * dayMs),
      last_applied_zone_id: zById['Row 3'].id,
    },
    {
      name: 'Insecticidal Soap', chemical: 'Potassium salts', target: 'Aphids',
      category: 'Biocontrol', unit: 'L', used: 30, limit_amount: 100, price: 4.2,
      last_applied_at: new Date(now - dayMs),
      last_applied_zone_id: zById['Row 4'].id,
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
