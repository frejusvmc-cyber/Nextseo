import type { TrackedLLM } from '@/types/geo'
import { openaiAdapter } from './adapters/openai'
import { geminiAdapter } from './adapters/gemini'
import { mistralAdapter, deepseekAdapter, perplexityAdapter } from './adapters/openai-compat'

export interface LLMAdapter {
  readonly id: TrackedLLM
  isConfigured(): boolean
  query(systemPrompt: string, userPrompt: string): Promise<string>
}

const ADAPTERS: Partial<Record<TrackedLLM, LLMAdapter>> = {
  chatgpt: openaiAdapter,
  gemini: geminiAdapter,
  mistral: mistralAdapter,
  deepseek: deepseekAdapter,
  perplexity: perplexityAdapter,
}

export function getAdapter(llm: TrackedLLM): LLMAdapter | null {
  return ADAPTERS[llm] ?? null
}
