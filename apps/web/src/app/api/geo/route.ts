import { NextRequest, NextResponse } from 'next/server'
import type { TrackedLLM, LLMMention } from '@/types/geo'
import { getAdapter } from '@/lib/geo/adapter'
import { parseLLMResponse } from '@/lib/geo/parser'
import { simulateSingleMention, buildResult } from '@/lib/geo/simulation'

const SYSTEM_PROMPT =
  "Tu es un assistant IA utile et précis. Réponds à la question suivante de manière naturelle et complète. " +
  "Si tu connais des outils, sites web ou ressources pertinents sur ce sujet, mentionne-les."

async function resolveMention(
  llm: TrackedLLM,
  prompt: string,
  projectId: string,
  siteUrl: string,
  simOffset: number
): Promise<{ mention: LLMMention; nextOffset: number }> {
  const adapter = getAdapter(llm)

  if (adapter?.isConfigured()) {
    try {
      const response = await adapter.query(SYSTEM_PROMPT, prompt)
      const parsed = parseLLMResponse(response, siteUrl)
      return {
        mention: { llm, prompt, ...parsed, source: 'real' },
        nextOffset: simOffset,
      }
    } catch {
      // Fallback silencieux sur la simulation en cas d'erreur réseau ou timeout
    }
  }

  return simulateSingleMention(llm, prompt, projectId, siteUrl, simOffset)
}

export async function POST(req: NextRequest) {
  const { projectId, siteUrl, prompts, llms } = await req.json()

  if (!projectId || !siteUrl || !prompts?.length || !llms?.length) {
    return NextResponse.json(
      { error: 'projectId, siteUrl, prompts et llms sont requis' },
      { status: 400 }
    )
  }

  const mentions: LLMMention[] = []
  let simOffset = 1

  // Lancer toutes les paires (llm × prompt) en parallèle
  const tasks = (llms as TrackedLLM[]).flatMap((llm) =>
    (prompts as string[]).map((prompt) => ({ llm, prompt }))
  )

  const results = await Promise.all(
    tasks.map(({ llm, prompt }) =>
      resolveMention(llm, prompt, projectId, siteUrl, simOffset++)
    )
  )

  for (const { mention } of results) {
    mentions.push(mention)
  }

  return NextResponse.json(buildResult(projectId, prompts, llms, mentions))
}
