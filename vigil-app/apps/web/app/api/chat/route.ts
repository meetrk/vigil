import { NextRequest } from 'next/server'
import { streamText, convertToModelMessages, type UIMessage, type LanguageModel } from 'ai'
import { gateway } from 'ai'
import { createOpenRouter } from '@openrouter/ai-sdk-provider'
import { createAnthropic } from '@ai-sdk/anthropic'
import {
  db,
  zones,
  detections,
  treatment_tasks,
  treatment_logs,
  forecast_snapshots,
  isDbConfigured,
} from '@/lib/db'
import { desc, gte } from 'drizzle-orm'

export const maxDuration = 60

async function buildFarmContext(): Promise<string> {
  if (!isDbConfigured) {
    return 'No live database is configured for this deployment. Answer general agronomy questions only and let the user know specific farm data is unavailable.'
  }

  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)

  const [zoneRows, recentDetections, openTasks, recentLogs, forecasts] = await Promise.all([
    db.select().from(zones).limit(200),
    db
      .select()
      .from(detections)
      .where(gte(detections.ts, sevenDaysAgo))
      .orderBy(desc(detections.ts))
      .limit(100),
    db.select().from(treatment_tasks).orderBy(desc(treatment_tasks.created_at)).limit(50),
    db.select().from(treatment_logs).orderBy(desc(treatment_logs.ts)).limit(30),
    db.select().from(forecast_snapshots).orderBy(desc(forecast_snapshots.computed_at)).limit(80),
  ])

  const zoneById = new Map(zoneRows.map((z) => [z.id, z.label] as const))

  const speciesCount = new Map<string, number>()
  for (const d of recentDetections) speciesCount.set(d.species, (speciesCount.get(d.species) ?? 0) + 1)
  const topSpecies = [...speciesCount.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5)

  const severityCount = recentDetections.reduce(
    (acc, d) => ((acc[d.severity] = (acc[d.severity] ?? 0) + 1), acc),
    {} as Record<string, number>,
  )

  const hotZoneScore = new Map<string, number>()
  for (const d of recentDetections) {
    const w = d.severity === 'high' ? 3 : d.severity === 'medium' ? 2 : 1
    hotZoneScore.set(d.zone_id, (hotZoneScore.get(d.zone_id) ?? 0) + w)
  }
  const hotZones = [...hotZoneScore.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([zid, score]) => `${zoneById.get(zid) ?? '(unknown zone)'} (risk score ${score})`)

  const pending = openTasks.filter((t) => t.status === 'pending')
  const inProgress = openTasks.filter((t) => t.status === 'in_progress')

  const nearestForecasts = [...forecasts]
    .filter((f) => f.threshold_eta >= 0)
    .sort((a, b) => a.threshold_eta - b.threshold_eta)
    .slice(0, 5)
    .map(
      (f) =>
        `${f.species} in ${zoneById.get(f.zone_id) ?? '(unknown zone)'} — ${
          f.threshold_eta === 0 ? 'threshold exceeded' : `${f.threshold_eta} day(s) until threshold`
        }`,
    )

  const lines: string[] = []
  lines.push(`Greenhouse: ${zoneRows.length} zones/rows tracked.`)
  lines.push(`Detections in last 7 days: ${recentDetections.length} total — severity ${JSON.stringify(severityCount)}.`)
  if (topSpecies.length > 0) {
    lines.push(`Top species spotted: ${topSpecies.map(([s, n]) => `${s} (${n})`).join(', ')}.`)
  }
  if (hotZones.length > 0) {
    lines.push(`Hottest zones: ${hotZones.join('; ')}.`)
  }
  lines.push(`Treatment tasks: ${pending.length} pending, ${inProgress.length} in progress, ${recentLogs.length} recent completions.`)
  if (pending.length > 0) {
    const sample = pending
      .slice(0, 6)
      .map((t) => `${t.product} for ${t.pest} at ${zoneById.get(t.zone_id) ?? '?'} (${t.priority})`)
      .join('; ')
    lines.push(`Pending tasks include: ${sample}.`)
  }
  if (nearestForecasts.length > 0) {
    lines.push(`Nearest forecast thresholds: ${nearestForecasts.join('; ')}.`)
  }
  return lines.join('\n')
}

export async function POST(req: NextRequest) {
  try {
    const { messages }: { messages: UIMessage[] } = await req.json()

    const context = await buildFarmContext()

    const system = `You are Vigil, an AI farm assistant for a greenhouse operation in Germany. You help the leader and workers understand pest pressure, plan treatments, and interpret forecasts. Be concise (2–5 sentences usually). When you cite numbers, cite from the live snapshot below. If the snapshot does not contain the answer, say so and offer general agronomy guidance.

Current farm snapshot (live):
${context}`

    const modelMessages = await convertToModelMessages(messages)

    // Pick the model based on which credential is configured.
    // Detect by key prefix so the same `ANTHROPIC_API_KEY` slot can hold either a
    // real Anthropic key or an OpenRouter key (existing convention in this repo).
    const ANTHROPIC_KEY = process.env.ANTHROPIC_API_KEY
    const OPENROUTER_KEY = process.env.OPENROUTER_API_KEY ?? (ANTHROPIC_KEY?.startsWith('sk-or-') ? ANTHROPIC_KEY : undefined)
    const REAL_ANTHROPIC_KEY = ANTHROPIC_KEY?.startsWith('sk-ant-') ? ANTHROPIC_KEY : undefined

    let model: LanguageModel
    let providerBranch: string
    if (OPENROUTER_KEY) {
      const openrouter = createOpenRouter({ apiKey: OPENROUTER_KEY })
      model = openrouter.chat('anthropic/claude-sonnet-4.5')
      providerBranch = 'openrouter'
    } else if (REAL_ANTHROPIC_KEY) {
      const anthropic = createAnthropic({ apiKey: REAL_ANTHROPIC_KEY })
      model = anthropic('claude-sonnet-4-5')
      providerBranch = 'anthropic'
    } else {
      // Vercel AI Gateway via AI_GATEWAY_API_KEY or VERCEL_OIDC_TOKEN
      model = gateway('anthropic/claude-sonnet-4.6')
      providerBranch = 'gateway'
    }

    console.log(`[POST /api/chat] provider=${providerBranch}`)

    const result = streamText({
      model,
      system,
      messages: modelMessages,
    })

    return result.toUIMessageStreamResponse({
      onError: (err) => {
        const msg = err instanceof Error ? err.message : 'AI provider error'
        console.error(`[POST /api/chat] provider=${providerBranch} stream error:`, err)
        return msg
      },
    })
  } catch (err) {
    console.error('[POST /api/chat]', err)
    return new Response(
      JSON.stringify({ error: 'Chat unavailable. Check AI Gateway configuration.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } },
    )
  }
}
