import { NextRequest, NextResponse } from 'next/server'
import { put } from '@vercel/blob'
import { generateText, Output } from 'ai'
import { getChatModel } from '@/lib/ai'
import { z } from 'zod'
import { db, floor_plans, zones, greenhouses, isDbConfigured } from '@/lib/db'
import { eq } from 'drizzle-orm'

const ZoneExtractionSchema = z.object({
  zones: z.array(
    z.object({
      label: z.string().describe('Row or zone label, e.g. "Row 1"'),
      x: z.number().min(0).max(100).describe('Left edge as % of image width'),
      y: z.number().min(0).max(100).describe('Top edge as % of image height'),
      w: z.number().min(0).max(100).describe('Width as % of image width'),
      h: z.number().min(0).max(100).describe('Height as % of image height'),
    })
  ),
})

function slugify(label: string): string {
  return label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

export async function POST(req: NextRequest) {
  if (!isDbConfigured) {
    return NextResponse.json(
      { error: 'Floor plan upload is unavailable in demo mode — configure a database, Blob store, and AI Gateway.' },
      { status: 503 },
    )
  }
  try {
    const form = await req.formData()
    const file = form.get('image') as File | null

    if (!file) {
      return NextResponse.json({ error: 'Missing image' }, { status: 400 })
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // Upload to Vercel Blob
    const blob = await put(`floor-plans/${Date.now()}-${file.name}`, buffer, {
      access: 'public',
      contentType: file.type || 'image/jpeg',
    })

    // Get or create a default greenhouse
    const [existing] = await db.select().from(greenhouses).limit(1)
    let greenhouseId = existing?.id
    if (!greenhouseId) {
      const [gh] = await db
        .insert(greenhouses)
        .values({ name: 'Greenhouse A', farm_id: '00000000-0000-0000-0000-000000000001' })
        .returning()
      greenhouseId = gh.id
    }

    // Extract zone layout via vision model
    const { model } = getChatModel()
    const { output } = await generateText({
      model,
      output: Output.object({ schema: ZoneExtractionSchema }),
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              image: new Uint8Array(bytes),
              mediaType: (file.type || 'image/jpeg') as 'image/jpeg' | 'image/png' | 'image/webp' | 'image/gif',
            },
            {
              type: 'text',
              text: `This is a top-view floor plan of a greenhouse. Identify all rows or planting zones.
For each zone, return its label (e.g. "Row 1", "Zone A") and bounding box as percentages of the total image dimensions (0–100).
x = left edge %, y = top edge %, w = width %, h = height %.
Be precise. Return every visible row or zone.`,
            },
          ],
        },
      ],
    })

    const extractedZones = output?.zones ?? []

    // Persist floor plan
    const [floorPlan] = await db
      .insert(floor_plans)
      .values({ greenhouse_id: greenhouseId, blob_url: blob.url })
      .returning()

    // Upsert zones (delete old floor-plan zones, insert new)
    await db.delete(zones).where(eq(zones.floor_plan_id, floorPlan.id))

    const insertedZones = extractedZones.length > 0
      ? await db
          .insert(zones)
          .values(
            extractedZones.map((z) => ({
              greenhouse_id: greenhouseId!,
              floor_plan_id: floorPlan.id,
              label: z.label,
              tag_code: slugify(z.label),
              x: z.x,
              y: z.y,
              w: z.w,
              h: z.h,
            }))
          )
          .returning()
      : []

    return NextResponse.json({
      floorPlanId: floorPlan.id,
      blobUrl: blob.url,
      zones: insertedZones,
    })
  } catch (err) {
    console.error('[POST /api/floor-plan/upload]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
