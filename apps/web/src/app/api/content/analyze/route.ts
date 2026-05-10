import { NextRequest, NextResponse } from 'next/server'
import type { ContentScore } from '@/types/content'

function countSyllables(word: string): number {
  word = word.toLowerCase().replace(/[^a-zàâäéèêëîïôùûüæœ]/g, '')
  if (!word) return 0
  const vowels = word.match(/[aeiouyàâäéèêëîïôùûüæœ]/g)
  return Math.max(1, vowels?.length ?? 1)
}

export async function POST(req: NextRequest) {
  const { text, keyword }: { text: string; keyword: string } = await req.json()

  if (!text?.trim()) {
    return NextResponse.json({ error: 'text requis' }, { status: 400 })
  }

  const kw = (keyword ?? '').toLowerCase().trim()

  // Nettoyage : supprimer le markdown pour le comptage
  const plain = text
    .replace(/#{1,6}\s/g, '')
    .replace(/\*\*/g, '')
    .replace(/\*/g, '')
    .replace(/`[^`]+`/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[-*+]\s/g, '')

  const words = plain.split(/\s+/).filter((w) => w.length > 0)
  const wordCount = words.length

  const sentences = plain.split(/[.!?]+/).filter((s) => s.trim().length > 5)
  const sentenceCount = sentences.length
  const avgSentenceLength = sentenceCount > 0 ? Math.round(wordCount / sentenceCount) : 0

  // Comptage mots-clés
  const textLower = plain.toLowerCase()
  const kwOccurrences = kw
    ? (textLower.match(new RegExp(kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) ?? []).length
    : 0
  const keywordDensity = wordCount > 0 ? parseFloat(((kwOccurrences / wordCount) * 100).toFixed(1)) : 0

  // Structure markdown
  const h2Count = (text.match(/^##\s/gm) ?? []).length
  const h3Count = (text.match(/^###\s/gm) ?? []).length

  // Score de lisibilité (Flesch-Kincaid simplifié pour le français)
  const totalSyllables = words.reduce((s, w) => s + countSyllables(w), 0)
  const avgSyllables = wordCount > 0 ? totalSyllables / wordCount : 0
  const rawFlesch = 206.835 - 1.015 * avgSentenceLength - 84.6 * avgSyllables
  const readability = Math.max(0, Math.min(100, Math.round(rawFlesch)))

  const textLow = text.toLowerCase()
  const hasIntroduction = textLow.includes('introduction') || sentences[0]?.split(' ').length > 15
  const hasConclusion = textLow.includes('conclusion') || textLow.includes('en résumé') || textLow.includes('pour conclure')

  // Suggestions
  const suggestions: string[] = []
  if (wordCount < 300) suggestions.push('Le contenu est trop court (< 300 mots) — visez au moins 600 mots.')
  if (kw && keywordDensity < 0.5) suggestions.push(`Le mot-clé "${kw}" est sous-utilisé (${keywordDensity}%) — visez 0.5-1.5%.`)
  if (kw && keywordDensity > 2.5) suggestions.push(`Le mot-clé "${kw}" est sur-utilisé (${keywordDensity}%) — risque de sur-optimisation.`)
  if (h2Count < 2) suggestions.push('Ajoutez au moins 2 titres H2 pour structurer le contenu.')
  if (avgSentenceLength > 25) suggestions.push('Phrases trop longues en moyenne — découpez pour améliorer la lisibilité.')
  if (readability < 40) suggestions.push('Lisibilité faible — simplifiez le vocabulaire et raccourcissez les phrases.')
  if (!hasIntroduction) suggestions.push('Ajoutez une introduction claire en début d\'article.')
  if (!hasConclusion) suggestions.push('Ajoutez une conclusion ou un résumé en fin d\'article.')
  if (h3Count === 0 && wordCount > 800) suggestions.push('Utilisez des H3 pour sous-structurer les sections longues.')

  // Score global
  let overall = 50
  if (wordCount >= 600) overall += 10
  if (wordCount >= 1200) overall += 5
  if (kw && keywordDensity >= 0.5 && keywordDensity <= 2) overall += 15
  if (h2Count >= 2) overall += 10
  if (h3Count >= 1) overall += 5
  if (readability >= 50) overall += 10
  if (hasIntroduction) overall += 5
  if (hasConclusion) overall += 5
  overall = Math.min(100, Math.max(0, overall - suggestions.length * 3))

  const score: ContentScore = {
    overall,
    keywordDensity,
    readability,
    wordCount,
    sentenceCount,
    avgSentenceLength,
    h2Count,
    h3Count,
    hasIntroduction,
    hasConclusion,
    suggestions,
  }

  return NextResponse.json(score)
}
