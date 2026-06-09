import { OverviewClient } from './OverviewClient'
import type { Zone, Detection, TreatmentTask } from '@vigil/types'
import { appBaseUrl } from '@/lib/app-url'

async function getZones(): Promise<Zone[]> {
  try {
    const res = await fetch(`${appBaseUrl}/api/zones`, { cache: 'no-store' })
    if (!res.ok) return []
    return res.json()
  } catch {
    return []
  }
}

async function getDetections(): Promise<Detection[]> {
  try {
    const res = await fetch(`${appBaseUrl}/api/detections`, { cache: 'no-store' })
    if (!res.ok) return []
    return res.json()
  } catch {
    return []
  }
}

async function getTasks(): Promise<TreatmentTask[]> {
  try {
    const res = await fetch(`${appBaseUrl}/api/tasks`, { cache: 'no-store' })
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
