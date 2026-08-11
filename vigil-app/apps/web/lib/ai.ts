import { gateway, type LanguageModel } from 'ai'
import { createOpenRouter } from '@openrouter/ai-sdk-provider'
import { createAnthropic } from '@ai-sdk/anthropic'

export function getChatModel(): { model: LanguageModel; providerBranch: string } {
  const ANTHROPIC_KEY = process.env.ANTHROPIC_API_KEY
  const OPENROUTER_KEY =
    process.env.OPENROUTER_API_KEY ?? (ANTHROPIC_KEY?.startsWith('sk-or-') ? ANTHROPIC_KEY : undefined)
  const REAL_ANTHROPIC_KEY = ANTHROPIC_KEY?.startsWith('sk-ant-') ? ANTHROPIC_KEY : undefined

  if (OPENROUTER_KEY) {
    const openrouter = createOpenRouter({ apiKey: OPENROUTER_KEY })
    return { model: openrouter.chat('anthropic/claude-sonnet-4.5'), providerBranch: 'openrouter' }
  }

  if (REAL_ANTHROPIC_KEY) {
    const anthropic = createAnthropic({ apiKey: REAL_ANTHROPIC_KEY })
    return { model: anthropic('claude-sonnet-4-5'), providerBranch: 'anthropic' }
  }

  return { model: gateway('anthropic/claude-sonnet-4.6'), providerBranch: 'gateway' }
}
