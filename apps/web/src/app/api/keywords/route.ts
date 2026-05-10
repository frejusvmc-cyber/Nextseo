import { NextRequest, NextResponse } from 'next/server'
import type { Keyword, KeywordCluster, KeywordResult, Intent, Trend, SerpFeature } from '@/types/keywords'

function seededRng(seed: number) {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff
    return (s >>> 0) / 0xffffffff
  }
}

const INTENT_MODIFIERS: Record<string, Intent> = {
  'comment': 'informationnel', 'qu\'est': 'informationnel', 'pourquoi': 'informationnel',
  'guide': 'informationnel', 'definition': 'informationnel', 'tutoriel': 'informationnel',
  'meilleur': 'commercial', 'comparatif': 'commercial', 'avis': 'commercial', 'vs': 'commercial',
  'prix': 'commercial', 'tarif': 'commercial', 'cout': 'commercial',
  'acheter': 'transactionnel', 'commander': 'transactionnel', 'devis': 'transactionnel',
  'gratuit': 'transactionnel', 'essai': 'transactionnel', 'telecharger': 'transactionnel',
}

function guessIntent(keyword: string): Intent {
  const lower = keyword.toLowerCase()
  for (const [mod, intent] of Object.entries(INTENT_MODIFIERS)) {
    if (lower.includes(mod)) return intent
  }
  return 'navigationnel'
}

const SERP_FEATURES: SerpFeature[] = ['featured_snippet', 'people_also_ask', 'shopping', 'images', 'news', 'local_pack', 'ai_overview', 'video']

function generateKeywords(seed: string, baseWord: string, siteUrl: string): KeywordResult {
  const rng = seededRng(seed.split('').reduce((a, c) => a + c.charCodeAt(0), 0))
  const domain = new URL(siteUrl).hostname

  const VARIATIONS = [
    baseWord,
    `meilleur ${baseWord}`,
    `${baseWord} gratuit`,
    `${baseWord} prix`,
    `${baseWord} comparatif`,
    `comment ${baseWord}`,
    `${baseWord} 2025`,
    `${baseWord} en ligne`,
    `${baseWord} france`,
    `${baseWord} professionnel`,
    `${baseWord} débutant`,
    `formation ${baseWord}`,
    `agence ${baseWord}`,
    `logiciel ${baseWord}`,
    `outil ${baseWord}`,
    `${baseWord} avis`,
    `${baseWord} tutorial`,
    `pourquoi ${baseWord}`,
    `${baseWord} vs concurrent`,
    `${baseWord} pour entreprise`,
  ]

  const keywords: Keyword[] = VARIATIONS.map((kw, i) => {
    const vol = Math.round(Math.pow(10, 1.5 + rng() * 3)) // 30 → 30 000
    const diff = Math.round(rng() * 90) + 5
    const cpc = Math.round(rng() * 1400) / 100 + 0.1
    const trend: Trend = rng() > 0.6 ? 'hausse' : rng() > 0.3 ? 'stable' : 'baisse'
    const inTop20 = rng() > 0.55
    const pos = inTop20 ? Math.round(rng() * 19) + 1 : null

    const serpCount = Math.floor(rng() * 4)
    const serp: SerpFeature[] = []
    for (let j = 0; j < serpCount; j++) {
      const f = SERP_FEATURES[Math.floor(rng() * SERP_FEATURES.length)]
      if (!serp.includes(f)) serp.push(f)
    }

    return {
      id: `kw_${i}`,
      keyword: kw,
      volume: vol,
      difficulty: diff,
      cpc,
      intent: guessIntent(kw),
      trend,
      currentPosition: pos,
      serp,
    }
  })

  // Clusters par intention
  const intentGroups: Record<Intent, Keyword[]> = {
    informationnel: [], navigationnel: [], commercial: [], transactionnel: [],
  }
  keywords.forEach((k) => intentGroups[k.intent].push(k))

  const intentLabels: Record<Intent, string> = {
    informationnel: 'Contenu informatif',
    navigationnel: 'Navigation de marque',
    commercial: 'Comparaison / Évaluation',
    transactionnel: 'Conversion',
  }

  const clusters: KeywordCluster[] = Object.entries(intentGroups)
    .filter(([, kws]) => kws.length > 0)
    .map(([intent, kws]) => {
      const avgVol = Math.round(kws.reduce((s, k) => s + k.volume, 0) / kws.length)
      const avgDiff = Math.round(kws.reduce((s, k) => s + k.difficulty, 0) / kws.length)
      const opportunity = avgDiff < 35 && avgVol > 200 ? 'forte' : avgDiff < 60 ? 'moyenne' : 'faible'
      return {
        topic: intentLabels[intent as Intent],
        intent: intent as Intent,
        keywords: kws.sort((a, b) => b.volume - a.volume),
        avgVolume: avgVol,
        avgDifficulty: avgDiff,
        opportunity,
      }
    })

  return { seed: baseWord, keywords: keywords.sort((a, b) => b.volume - a.volume), clusters }
}

export async function POST(req: NextRequest) {
  const { projectId, siteUrl, seed } = await req.json()
  if (!projectId || !siteUrl || !seed?.trim()) {
    return NextResponse.json({ error: 'projectId, siteUrl et seed requis' }, { status: 400 })
  }
  await new Promise((r) => setTimeout(r, 800))
  return NextResponse.json(generateKeywords(projectId + seed, seed.trim(), siteUrl))
}
