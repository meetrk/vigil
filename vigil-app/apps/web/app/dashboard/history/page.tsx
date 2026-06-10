import { HistoryClient, type TreatmentLogRow } from './HistoryClient'
import { appBaseUrl } from '@/lib/app-url'

async function fetchLogs(): Promise<TreatmentLogRow[]> {
  try {
    const res = await fetch(`${appBaseUrl}/api/treatment-logs`, { cache: 'no-store' })
    if (!res.ok) return []
    return res.json()
  } catch {
    return []
  }
}

export default async function HistoryPage() {
  const logs = await fetchLogs()
  return <HistoryClient logs={logs} />
}
