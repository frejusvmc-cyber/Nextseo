import type { TrackedLLM } from '@/types/geo'
import type { LLMAdapter } from '../adapter'

interface OpenAICompatConfig {
  id: TrackedLLM
  baseURL: string
  apiKeyEnvVar: string
  model: string
}

class OpenAICompatAdapter implements LLMAdapter {
  readonly id: TrackedLLM
  private readonly baseURL: string
  private readonly apiKeyEnvVar: string
  private readonly model: string

  constructor(config: OpenAICompatConfig) {
    this.id = config.id
    this.baseURL = config.baseURL
    this.apiKeyEnvVar = config.apiKeyEnvVar
    this.model = config.model
  }

  isConfigured(): boolean {
    return !!process.env[this.apiKeyEnvVar]
  }

  async query(systemPrompt: string, userPrompt: string): Promise<string> {
    const { default: OpenAI } = await import('openai')
    const client = new OpenAI({
      apiKey: process.env[this.apiKeyEnvVar]!,
      baseURL: this.baseURL,
    })

    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 10_000)

    try {
      const res = await client.chat.completions.create(
        {
          model: this.model,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
          max_tokens: 500,
          temperature: 0.7,
        },
        { signal: controller.signal }
      )
      return res.choices[0]?.message?.content ?? ''
    } finally {
      clearTimeout(timeout)
    }
  }
}

export const mistralAdapter = new OpenAICompatAdapter({
  id: 'mistral',
  baseURL: 'https://api.mistral.ai/v1',
  apiKeyEnvVar: 'MISTRAL_API_KEY',
  model: 'mistral-small-latest',
})

export const deepseekAdapter = new OpenAICompatAdapter({
  id: 'deepseek',
  baseURL: 'https://api.deepseek.com',
  apiKeyEnvVar: 'DEEPSEEK_API_KEY',
  model: 'deepseek-chat',
})

export const perplexityAdapter = new OpenAICompatAdapter({
  id: 'perplexity',
  baseURL: 'https://api.perplexity.ai',
  apiKeyEnvVar: 'PERPLEXITY_API_KEY',
  model: 'llama-3.1-sonar-small-128k-online',
})
