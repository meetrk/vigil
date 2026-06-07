import { ForecastClient } from './ForecastClient'
import type { Zone, Detection, ForecastSnapshot, TreatmentTask } from '@vigil/types'

async function fetchAll() {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'
  const [zonesRes, detectionsRes, forecastRes, tasksRes] = await Promise.all([
    fetch(`${base}/api/zones`, { cache: 'no-store' }),
    fetch(`${base}/api/detections`, { cache: 'no-store' }),
    fetch(`${base}/api/forecast`, { cache: 'no-store' }),
    fetch(`${base}/api/tasks`, { cache: 'no-store' }),
  ])
  const zones: Zone[] = zonesRes.ok ? await zonesRes.json() : []
  const detections: Detection[] = detectionsRes.ok ? await detectionsRes.json() : []
  const forecasts: ForecastSnapshot[] = forecastRes.ok ? await forecastRes.json() : []
  const tasks: TreatmentTask[] = tasksRes.ok ? await tasksRes.json() : []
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
