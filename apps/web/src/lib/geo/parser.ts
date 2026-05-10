import type { Sentiment } from '@/types/geo'

export interface ParsedMention {
  mentioned: boolean
  asRecommendation: boolean
  sentiment: Sentiment
  urlCited: string | null
  excerpt: string
  score: number
}

const POSITIVE_WORDS = [
  'recommande', 'recommandé', 'conseille', 'conseillé', 'suggère', 'suggéré',
  'excellent', 'excellente', 'remarquable', 'idéal', 'idéale', 'parfait',
  'référence', 'leader', 'fiable', 'efficace', 'performant', 'qualité',
  'incontournable', 'meilleur', 'top', 'populaire', 'reconnu', 'reconnu',
]

const NEGATIVE_WORDS = [
  'limité', 'limitée', 'insuffisant', 'insuffisante', 'problème', 'problèmes',
  'éviter', 'déconseillé', 'médiocre', 'mauvais', 'faible', 'manque',
  'incomplet', 'incomplète', 'décevant', 'décevante', 'obsolète',
]

const RECOMMENDATION_PHRASES = [
  'je recommande', 'je conseille', 'je suggère', 'il est recommandé',
  'il est conseillé', 'essayez', 'visitez', 'consultez', 'découvrez',
  'je vous recommande', 'je vous conseille',
]

function extractExcerpt(text: string, hostname: string): string {
  const lower = text.toLowerCase()
  const idx = lower.indexOf(hostname.toLowerCase())
  if (idx === -1) return ''
  const start = Math.max(0, idx - 100)
  const end = Math.min(text.length, idx + hostname.length + 100)
  let excerpt = text.slice(start, end).trim()
  if (start > 0) excerpt = '…' + excerpt
  if (end < text.length) excerpt = excerpt + '…'
  return excerpt
}

function detectSentiment(text: string, hostname: string): Sentiment {
  const lower = text.toLowerCase()
  const idx = lower.indexOf(hostname.toLowerCase())
  if (idx === -1) return 'neutre'

  // Fenêtre de contexte ±200 chars autour de la mention
  const window = lower.slice(Math.max(0, idx - 200), idx + hostname.length + 200)

  const posScore = POSITIVE_WORDS.filter((w) => window.includes(w)).length
  const negScore = NEGATIVE_WORDS.filter((w) => window.includes(w)).length

  if (posScore > negScore) return 'positif'
  if (negScore > posScore) return 'negatif'
  return 'neutre'
}

function computeScore(mentioned: boolean, sentiment: Sentiment, urlCited: string | null): number {
  if (!mentioned) return 0
  const base =
    sentiment === 'positif' ? 70 + Math.random() * 30 :
    sentiment === 'neutre'  ? 30 + Math.random() * 30 :
                              5 + Math.random() * 20
  const urlBonus = urlCited ? 5 : 0
  return Math.round(Math.min(100, base + urlBonus))
}

export function parseLLMResponse(response: string, siteUrl: string): ParsedMention {
  let hostname: string
  try {
    hostname = new URL(siteUrl).hostname
  } catch {
    hostname = siteUrl
  }

  const lower = response.toLowerCase()
  const mentioned = lower.includes(hostname.toLowerCase())

  if (!mentioned) {
    return { mentioned: false, asRecommendation: false, sentiment: 'neutre', urlCited: null, excerpt: '', score: 0 }
  }

  // Détecter les URLs citées contenant le hostname
  const urlMatches = response.match(/(https?:\/\/[^\s<>"']+)/g) ?? []
  const urlCited = urlMatches.find((u) => u.includes(hostname)) ?? null

  const sentiment = detectSentiment(response, hostname)
  const asRecommendation = RECOMMENDATION_PHRASES.some((p) => lower.includes(p))
  const excerpt = extractExcerpt(response, hostname)
  const score = computeScore(true, sentiment, urlCited)

  return { mentioned, asRecommendation, sentiment, urlCited, excerpt, score }
}
