export type Intent = 'informationnel' | 'navigationnel' | 'commercial' | 'transactionnel'

export type Trend = 'hausse' | 'stable' | 'baisse'

export interface Keyword {
  id: string
  keyword: string
  volume: number       // recherches/mois
  difficulty: number   // 0-100
  cpc: number          // €
  intent: Intent
  trend: Trend
  currentPosition: number | null  // position actuelle (null = absent)
  serp: SerpFeature[]  // features SERP présentes
}

export type SerpFeature =
  | 'featured_snippet'
  | 'people_also_ask'
  | 'shopping'
  | 'images'
  | 'news'
  | 'local_pack'
  | 'ai_overview'
  | 'video'

export interface KeywordCluster {
  topic: string
  intent: Intent
  keywords: Keyword[]
  avgVolume: number
  avgDifficulty: number
  opportunity: 'forte' | 'moyenne' | 'faible'
}

export interface KeywordResult {
  seed: string
  keywords: Keyword[]
  clusters: KeywordCluster[]
}
