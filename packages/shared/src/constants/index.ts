/** Couleurs du design system NextSEO */
export const COLORS = {
  background: '#0A0A0A',
  surface: '#1A1A1A',
  border: '#2A2A2A',
  accent: '#F5C518',
  accentHover: '#D4A800',
  foreground: '#FAFAFA',
  muted: '#888888',
  success: '#22C55E',
  error: '#EF4444',
  info: '#3B82F6',
} as const

/** Seuils Core Web Vitals (recommandations Google) */
export const CWV_THRESHOLDS = {
  LCP: { good: 2500, poor: 4000 },
  INP: { good: 200, poor: 500 },
  CLS: { good: 0.1, poor: 0.25 },
  FID: { good: 100, poor: 300 },
  TTFB: { good: 800, poor: 1800 },
} as const

/** LLMs disponibles par region */
export const LLMS_BY_REGION = {
  usa: ['chatgpt', 'gemini', 'perplexity', 'copilot', 'grok', 'meta-ai'],
  europe: ['mistral'],
  china: ['deepseek', 'qwen', 'ernie'],
  korea_japan: ['clova'],
  middle_east: ['jais', 'falcon'],
} as const

/** Poids des dimensions de l'audit (sur 100) */
export const AUDIT_WEIGHTS = {
  technique: 25,
  contenu: 25,
  performance: 20,
  maillage: 15,
  geoReadiness: 15,
} as const

/** Limites par plan de facturation */
export const PLAN_LIMITS = {
  free: { analyses: 10, geoTrackings: 3, reports: 1 },
  solo: { analyses: 100, geoTrackings: 20, reports: 5 },
  pro: { analyses: 500, geoTrackings: 100, reports: 20 },
  agency: { analyses: Infinity, geoTrackings: 500, reports: Infinity },
} as const
