import { NextRequest } from 'next/server'
import type { BriefInput } from '@/types/content'
import { CONTENT_LENGTH_CONFIG, CONTENT_ANGLE_LABELS } from '@/types/content'

const OLLAMA_URL = process.env.OLLAMA_URL ?? 'http://localhost:11434'
const OLLAMA_MODEL = process.env.OLLAMA_MODEL ?? 'qwen2:0.5b'

export async function POST(req: NextRequest) {
  const { input, projectContext }: { input: BriefInput; projectContext?: { name: string; siteUrl: string } } = await req.json()

  const lengthInfo = CONTENT_LENGTH_CONFIG[input.length]
  const angleLabel = CONTENT_ANGLE_LABELS[input.angle]
  const secondaryKws = input.secondaryKeywords.filter(Boolean).join(', ') || 'aucun spécifié'
  const siteContext = projectContext ? `pour le site ${projectContext.name} (${projectContext.siteUrl})` : ''

  const prompt = `Tu es un expert SEO et rédacteur web. Génère un brief de contenu SEO complet et structuré ${siteContext}.

Paramètres du brief :
- Mot-clé principal : "${input.keyword}"
- Mots-clés secondaires : ${secondaryKws}
- Intention de recherche : ${input.intent}
- Format : ${angleLabel}
- Longueur cible : ${lengthInfo.words}
- Audience cible : ${input.audience || 'grand public'}

Génère le brief dans ce format EXACT (en français) :

# Brief SEO — ${input.keyword}

## 🎯 Objectif
[1-2 phrases sur l'objectif de cet article]

## 👤 Persona cible
[Description courte de l'audience]

## 🔑 Mots-clés
- Principal : **${input.keyword}**
- Secondaires : [liste]
- Densité cible : [X%]

## 📐 Structure recommandée
[H1 suggéré]

### Introduction (100-150 mots)
[Ce que doit couvrir l'intro]

### [H2 1]
- [Point clé 1]
- [Point clé 2]

### [H2 2]
- [Point clé 1]
- [Point clé 2]

### [H2 3]
- [Point clé 1]
- [Point clé 2]

### Conclusion (100-150 mots)
[Ce que doit couvrir la conclusion]

## 🔗 Maillage interne suggéré
- [Page 1 à lier]
- [Page 2 à lier]

## ✅ Checklist on-page
- [ ] Title tag optimisé (55-60 caractères)
- [ ] Meta description (150-160 caractères)
- [ ] URL courte avec le mot-clé
- [ ] Images avec alt text
- [ ] Schema markup adapté

## 📊 KPIs à suivre
- Position cible : top 10
- CTR cible : > 5%
- Temps de lecture estimé : ${input.length === 'court' ? '3-4 min' : input.length === 'moyen' ? '5-8 min' : input.length === 'long' ? '10-15 min' : '15-20 min'}

Sois précis, actionnable, et adapte le contenu au secteur SEO.`

  let ollamaRes: Response
  try {
    ollamaRes = await fetch(`${OLLAMA_URL}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        messages: [
          { role: 'system', content: 'Tu es un expert SEO et rédacteur web. Génère des briefs SEO professionnels et actionnables en français. Respecte scrupuleusement le format demandé.' },
          { role: 'user', content: prompt },
        ],
        stream: true,
        options: { temperature: 0.5, num_predict: 1500 },
      }),
    })
  } catch {
    return new Response(
      JSON.stringify({ error: 'Ollama inaccessible. Vérifiez que le service est démarré.' }),
      { status: 503, headers: { 'Content-Type': 'application/json' } }
    )
  }

  if (!ollamaRes.ok) {
    return new Response(
      JSON.stringify({ error: `Erreur Ollama : ${await ollamaRes.text()}` }),
      { status: ollamaRes.status, headers: { 'Content-Type': 'application/json' } }
    )
  }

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
            if (json?.done) { controller.close(); return }
          } catch { /* incomplete chunk */ }
        }
      }
      controller.close()
    },
  })

  return new Response(readable, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
