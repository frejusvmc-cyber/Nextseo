import { NextRequest } from 'next/server'

const OLLAMA_URL = process.env.OLLAMA_URL ?? 'http://localhost:11434'
const OLLAMA_MODEL = process.env.OLLAMA_MODEL ?? 'llama3.2'

export async function POST(req: NextRequest) {
  const { messages, projectContext } = await req.json()

  const systemPrompt = projectContext
    ? `Tu es un expert SEO dédié au site "${projectContext.name}" (${projectContext.siteUrl}), type : ${projectContext.businessType}, pays : ${projectContext.country}.
Réponds uniquement en français. Sois direct, concis et actionnable. Donne des recommandations concrètes basées sur les meilleures pratiques SEO 2025, y compris la visibilité dans les moteurs IA (GEO/AEO).
Ne fais pas de longues introductions. Va droit au but.`
    : `Tu es un expert SEO. Réponds uniquement en français. Sois direct, concis et actionnable. Va droit au but sans longues introductions.`

  const ollamaMessages = [
    { role: 'system', content: systemPrompt },
    ...messages,
  ]

  let ollamaRes: Response
  try {
    ollamaRes = await fetch(`${OLLAMA_URL}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        messages: ollamaMessages,
        stream: true,
        options: {
          temperature: 0.4,
          num_predict: 1024,
        },
      }),
    })
  } catch {
    return new Response(
      JSON.stringify({ error: 'Ollama inaccessible. Vérifiez que Ollama est démarré (ollama serve).' }),
      { status: 503, headers: { 'Content-Type': 'application/json' } }
    )
  }

  if (!ollamaRes.ok) {
    const err = await ollamaRes.text()
    return new Response(
      JSON.stringify({ error: `Erreur Ollama : ${err}` }),
      { status: ollamaRes.status, headers: { 'Content-Type': 'application/json' } }
    )
  }

  // Transformer le stream NDJSON d'Ollama en texte brut pour le client
  const encoder = new TextEncoder()
  const readable = new ReadableStream({
    async start(controller) {
      const reader = ollamaRes.body!.getReader()
      const decoder = new TextDecoder()
      let buf = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buf += decoder.decode(value, { stream: true })
        const lines = buf.split('\n')
        buf = lines.pop() ?? ''

        for (const line of lines) {
          if (!line.trim()) continue
          try {
            const json = JSON.parse(line)
            const token = json?.message?.content ?? ''
            if (token) controller.enqueue(encoder.encode(token))
            if (json?.done) {
              controller.close()
              return
            }
          } catch {
            // ligne incomplète, on ignore
          }
        }
      }
      controller.close()
    },
  })

  return new Response(readable, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
