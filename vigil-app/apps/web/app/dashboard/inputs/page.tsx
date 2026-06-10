import { InputsClient, type InputsClientData } from './InputsClient'
import { appBaseUrl } from '@/lib/app-url'

async function fetchInputs(): Promise<InputsClientData> {
  try {
    const res = await fetch(`${appBaseUrl}/api/inputs`, { cache: 'no-store' })
    if (!res.ok) return { pesticides: [], spendSeries: { weeks: [], values: [] } }
    return res.json()
  } catch {
    return { pesticides: [], spendSeries: { weeks: [], values: [] } }
  }
}

export default async function InputsPage() {
  const data = await fetchInputs()
  return <InputsClient data={data} />
}
