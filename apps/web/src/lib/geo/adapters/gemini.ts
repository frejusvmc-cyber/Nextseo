import type { LLMAdapter } from '../adapter'

class GeminiAdapter implements LLMAdapter {
  readonly id = 'gemini' as const

  isConfigured(): boolean {
    return !!process.env.GOOGLE_GEMINI_API_KEY
  }

  async query(systemPrompt: string, userPrompt: string): Promise<string> {
    const { GoogleGenerativeAI } = await import('@google/generative-ai')
    const client = new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY!)
    const model = client.getGenerativeModel({ model: 'gemini-1.5-flash' })

    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 10_000)

    try {
      const result = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }] }],
        generationConfig: { maxOutputTokens: 500, temperature: 0.7 },
      })
      return result.response.text()
    } finally {
      clearTimeout(timeout)
    }
  }
}

export const geminiAdapter = new GeminiAdapter()
