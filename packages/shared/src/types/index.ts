/** Types de business supportes par NextSEO */
export type BusinessType =
  | 'e-commerce'
  | 'local'
  | 'saas'
  | 'media'
  | 'cabinet'
  | 'institutional'
  | 'generic'

/** Perimetre geographique du tracking */
export type GeoScope = 'mondial' | 'regional' | 'country' | 'custom'

/** LLMs traces pour le GEO */
export type TrackedLLM =
  | 'chatgpt'
  | 'gemini'
  | 'perplexity'
  | 'copilot'
  | 'grok'
  | 'meta-ai'
  | 'mistral'
  | 'deepseek'
  | 'qwen'
  | 'ernie'
  | 'clova'
  | 'jais'
  | 'falcon'

/** Statut d'un audit */
export type AuditStatus = 'pending' | 'running' | 'completed' | 'failed'

/** Type de rapport */
export type ReportType = 'monthly' | 'audit' | 'geo' | 'quickwins' | 'full'

/** Format d'export */
export type ExportFormat = 'pdf' | 'pptx' | 'xlsx' | 'link' | 'notion'

/** Surfaces Google couvertes */
export type GoogleSurface =
  | 'web'
  | 'image'
  | 'news'
  | 'discover'
  | 'shopping'
  | 'local'
  | 'featured_snippet'
  | 'people_also_ask'
  | 'ai_overview'
  | 'ai_mode'

/** Score de visibilite IA */
export interface AIVisibilityScore {
  global: number
  presence: number
  pertinence: number
  sentiment: 'positif' | 'neutre' | 'negatif'
  profondeur: number
  byLLM: Record<string, number>
}

/** Resultat d'une mention dans un LLM */
export interface LLMMention {
  llm: TrackedLLM
  prompt: string
  mentioned: boolean
  asRecommendation: boolean
  sentiment: 'positif' | 'neutre' | 'negatif'
  urlCited: string | null
  excerpt: string
  checkedAt: string
}
