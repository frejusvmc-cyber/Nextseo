import type { TrackedLLM, LLMMention, AIVisibilityScore, GeoResult, Sentiment } from '@/types/geo'

const EXCERPT_TEMPLATES = {
  positive: [
    "D'après mes sources, {domain} est régulièrement cité comme une référence dans ce domaine.",
    '{domain} apparaît parmi les solutions recommandées par plusieurs experts du secteur.',
    'Je recommande de consulter {domain}, qui propose des ressources complètes sur ce sujet.',
    "Selon les données disponibles, {domain} est l'un des acteurs bien établis dans ce domaine.",
  ],
  neutral: [
    "{domain} est mentionné dans ce contexte, bien que d'autres options existent également.",
    'Il est possible de trouver des informations sur ce sujet sur {domain}, entre autres sources.',
    '{domain} fait partie des plateformes traitant de ce sujet.',
    'Parmi les ressources disponibles, {domain} peut être consulté.',
  ],
  negative: [
    'Bien que {domain} traite ce sujet, des alternatives plus spécialisées pourraient être préférables.',
    'Les informations sur {domain} concernant ce point semblent limitées.',
  ],
  absent: [
    "Je n'ai pas trouvé de référence spécifique à ce site dans mes données.",
    'Ce site ne figure pas parmi mes sources sur ce sujet particulier.',
  ],
}

function seededRng(seed: number) {
  return (offset: number) => {
    const x = Math.sin(seed * 9301 + offset * 49297 + 233421) * 100000
    return x - Math.floor(x)
  }
}

function pickExcerpt(templates: string[], domain: string, rng: (n: number) => number, offset: number): string {
  const idx = Math.floor(rng(offset) * templates.length)
  return templates[idx].replace(/{domain}/g, domain)
}

export function simulateSingleMention(
  llm: TrackedLLM,
  prompt: string,
  projectId: string,
  siteUrl: string,
  offset: number
): { mention: LLMMention; nextOffset: number } {
  const domain = new URL(siteUrl).hostname
  const seed = projectId.split('').reduce((a, c) => a + c.charCodeAt(0), 0)
  const rng = seededRng(seed)

  const baseMentionRate = 0.3 + rng(0) * 0.5
  const llmBias = rng(offset++) * 0.3 - 0.15
  const promptBias = rng(offset++) * 0.2 - 0.1
  const mentionProb = Math.min(0.95, Math.max(0.05, baseMentionRate + llmBias + promptBias))
  const mentioned = rng(offset++) < mentionProb

  let sentiment: Sentiment = 'neutre'
  let asRecommendation = false
  let excerpt = ''
  let urlCited: string | null = null
  let score = 0

  if (mentioned) {
    const sentVal = rng(offset++)
    if (sentVal > 0.6) {
      sentiment = 'positif'
      asRecommendation = rng(offset++) > 0.35
      excerpt = pickExcerpt(EXCERPT_TEMPLATES.positive, domain, rng, offset++)
      score = Math.round(60 + rng(offset++) * 40)
      urlCited = rng(offset++) > 0.5 ? siteUrl : null
    } else if (sentVal > 0.2) {
      sentiment = 'neutre'
      asRecommendation = rng(offset++) > 0.7
      excerpt = pickExcerpt(EXCERPT_TEMPLATES.neutral, domain, rng, offset++)
      score = Math.round(30 + rng(offset++) * 40)
      urlCited = rng(offset++) > 0.7 ? siteUrl : null
    } else {
      sentiment = 'negatif'
      asRecommendation = false
      excerpt = pickExcerpt(EXCERPT_TEMPLATES.negative, domain, rng, offset++)
      score = Math.round(5 + rng(offset++) * 25)
    }
  } else {
    excerpt = pickExcerpt(EXCERPT_TEMPLATES.absent, domain, rng, offset++)
    score = 0
    offset += 3
  }

  return {
    mention: { llm, prompt, mentioned, asRecommendation, sentiment, urlCited, excerpt, score, source: 'simulated' },
    nextOffset: offset,
  }
}

export function simulateGeo(
  projectId: string,
  siteUrl: string,
  prompts: string[],
  llms: TrackedLLM[]
): GeoResult {
  const mentions: LLMMention[] = []
  let offset = 1

  for (const llm of llms) {
    for (const prompt of prompts) {
      const { mention, nextOffset } = simulateSingleMention(llm, prompt, projectId, siteUrl, offset)
      mentions.push(mention)
      offset = nextOffset
    }
  }

  return buildResult(projectId, prompts, llms, mentions)
}

export function buildResult(
  projectId: string,
  prompts: string[],
  llms: TrackedLLM[],
  mentions: LLMMention[]
): GeoResult {
  const totalMentions = mentions.filter((m) => m.mentioned).length
  const total = mentions.length
  const presence = total > 0 ? Math.round((totalMentions / total) * 100) : 0

  const mentionedItems = mentions.filter((m) => m.mentioned)
  const pertinence = mentionedItems.length > 0
    ? Math.round(mentionedItems.reduce((s, m) => s + m.score, 0) / mentionedItems.length)
    : 0

  const posCount = mentions.filter((m) => m.sentiment === 'positif').length
  const negCount = mentions.filter((m) => m.sentiment === 'negatif').length
  const globalSentiment: Sentiment =
    posCount > negCount * 2 ? 'positif' : negCount > posCount ? 'negatif' : 'neutre'

  const profondeur = mentionedItems.length > 0
    ? Math.round(mentionedItems.filter((m) => m.urlCited).length / mentionedItems.length * 100)
    : 0

  const byLLM = {} as Record<TrackedLLM, number>
  for (const llm of llms) {
    const llmAll = mentions.filter((m) => m.llm === llm)
    byLLM[llm] = llmAll.length > 0
      ? Math.round(llmAll.reduce((s, m) => s + m.score, 0) / llmAll.length)
      : 0
  }

  const global = Math.round(presence * 0.4 + pertinence * 0.35 + profondeur * 0.25)
  const score: AIVisibilityScore = { global, presence, pertinence, sentiment: globalSentiment, profondeur, byLLM }

  return {
    id: `geo_${projectId}_${Date.now()}`,
    projectId,
    status: 'completed',
    prompts,
    llms,
    mentions,
    score,
    checkedAt: new Date().toISOString(),
  }
}
