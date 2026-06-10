import { CampaignsClient } from './CampaignsClient'
import type { Zone, TreatmentTask } from '@vigil/types'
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
  const [zones, tasks] = await Promise.all([
    safeFetchJson<Zone>('/api/zones'),
    safeFetchJson<TreatmentTask>('/api/tasks'),
  ])
  return { zones, tasks }
}

export default async function CampaignsPage() {
  const { zones, tasks } = await fetchAll()
  return <CampaignsClient zones={zones} tasks={tasks} />
}
