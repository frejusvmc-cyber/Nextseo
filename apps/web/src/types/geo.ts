export type TrackedLLM =
  | 'chatgpt'
  | 'gemini'
  | 'perplexity'
  | 'copilot'
  | 'meta-ai'
  | 'mistral'
  | 'deepseek'
  | 'grok'

export type Sentiment = 'positif' | 'neutre' | 'negatif'

export interface LLMConfig {
  id: TrackedLLM
  label: string
  color: string
  region: string
}

export const LLM_CONFIGS: LLMConfig[] = [
  { id: 'chatgpt',   label: 'ChatGPT',   color: '#10A37F', region: 'Mondial' },
  { id: 'gemini',    label: 'Gemini',    color: '#4285F4', region: 'Mondial' },
  { id: 'perplexity',label: 'Perplexity',color: '#20B8CD', region: 'Mondial' },
  { id: 'copilot',   label: 'Copilot',   color: '#0078D4', region: 'Mondial' },
  { id: 'meta-ai',   label: 'Meta AI',   color: '#0082FB', region: 'Mondial' },
  { id: 'mistral',   label: 'Mistral',   color: '#FF6B35', region: 'Europe'  },
  { id: 'deepseek',  label: 'DeepSeek',  color: '#6366F1', region: 'Asie'   },
  { id: 'grok',      label: 'Grok',      color: '#E7E7E7', region: 'Mondial' },
]

export interface LLMMention {
  llm: TrackedLLM
  prompt: string
  mentioned: boolean
  asRecommendation: boolean
  sentiment: Sentiment
  urlCited: string | null
  excerpt: string
  score: number // 0-100
  source?: 'real' | 'simulated'
}

export interface AIVisibilityScore {
  global: number     // score /100
  presence: number   // % de fois mentionné
  pertinence: number // qualité de la mention /100
  sentiment: Sentiment
  profondeur: number // richesse de la citation /100
  byLLM: Record<TrackedLLM, number>
}

export interface GeoResult {
  id: string
  projectId: string
  status: 'completed'
  prompts: string[]
  llms: TrackedLLM[]
  mentions: LLMMention[]
  score: AIVisibilityScore
  checkedAt: string
}
