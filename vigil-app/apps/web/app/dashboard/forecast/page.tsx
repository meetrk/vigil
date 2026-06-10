import { ForecastClient } from './ForecastClient'
import type { Zone, Detection, ForecastSnapshot, TreatmentTask } from '@vigil/types'
import { appBaseUrl } from '@/lib/app-url'

async function safeFetchJson<T>(path: string): Promise<T[]> {
  try {
    const res = await fetch(`${appBaseUrl}${path}`, { cache: 'no-store' })
    if (!res.ok) return []
    return res.json()
  } catch {
    return []
  }
}

async function fetchAll() {
  const [zones, detections, forecasts, tasks] = await Promise.all([
    safeFetchJson<Zone>('/api/zones'),
    safeFetchJson<Detection>('/api/detections'),
    safeFetchJson<ForecastSnapshot>('/api/forecast'),
    safeFetchJson<TreatmentTask>('/api/tasks'),
  ])
  return { zones, detections, forecasts, tasks }
}

export default async function ForecastPage() {
  const { zones, detections, forecasts, tasks } = await fetchAll()
  return (
    <ForecastClient
      zones={zones}
      detections={detections}
      forecasts={forecasts}
      tasks={tasks}
    />
  )
}
