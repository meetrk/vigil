import { OverviewClient } from './OverviewClient'
import type { Zone, Detection, TreatmentTask } from '@vigil/types'

async function getZones(): Promise<Zone[]> {
  try {
    const base = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'
    const res = await fetch(`${base}/api/zones`, { cache: 'no-store' })
    if (!res.ok) return []
    return res.json()
  } catch {
    return []
  }
}

async function getDetections(): Promise<Detection[]> {
  try {
    const base = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'
    const res = await fetch(`${base}/api/detections`, { cache: 'no-store' })
    if (!res.ok) return []
    return res.json()
  } catch {
    return []
  }
}

async function getTasks(): Promise<TreatmentTask[]> {
  try {
    const base = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'
    const res = await fetch(`${base}/api/tasks`, { cache: 'no-store' })
    if (!res.ok) return []
    return res.json()
  } catch {
    return []
  }
}

export default async function OverviewPage() {
  const [zones, detections, tasks] = await Promise.all([
    getZones(),
    getDetections(),
    getTasks(),
  ])

  return <OverviewClient zones={zones} initialDetections={detections} tasks={tasks} />
}
