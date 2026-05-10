import type { LLMAdapter } from '../adapter'

class OpenAIAdapter implements LLMAdapter {
  readonly id = 'chatgpt' as const

  isConfigured(): boolean {
    return !!process.env.OPENAI_API_KEY
  }

  async query(systemPrompt: string, userPrompt: string): Promise<string> {
    const { default: OpenAI } = await import('openai')
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 10_000)

    try {
      const res = await client.chat.completions.create(
        {
          model: 'gpt-4o-mini',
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

export const openaiAdapter = new OpenAIAdapter()
