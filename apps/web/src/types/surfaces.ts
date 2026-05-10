export type GoogleSurfaceId =
  | 'web'
  | 'images'
  | 'news'
  | 'discover'
  | 'shopping'
  | 'local'
  | 'featured_snippet'
  | 'people_also_ask'
  | 'ai_overview'
  | 'ai_mode'

export interface SurfaceConfig {
  id: GoogleSurfaceId
  label: string
  description: string
  color: string
  requiresSetup?: string // pré-requis pour apparaître
}

export const SURFACE_CONFIGS: SurfaceConfig[] = [
  { id: 'web',             label: 'Résultats web',      description: 'Résultats organiques classiques',             color: '#3B82F6' },
  { id: 'featured_snippet',label: 'Featured Snippet',   description: 'Position 0 — réponse directe',               color: '#F5C518' },
  { id: 'people_also_ask', label: 'People Also Ask',    description: 'Questions associées dans la SERP',            color: '#8B5CF6' },
  { id: 'images',          label: 'Images',             description: 'Résultats dans Google Images',               color: '#10B981' },
  { id: 'news',            label: 'Actualités',         description: 'Google Actualités et top stories',           color: '#EF4444', requiresSetup: 'Publication régulière requise' },
  { id: 'discover',        label: 'Discover',           description: 'Feed personnalisé Google Discover',          color: '#F97316', requiresSetup: 'Contenu éditorial nécessaire' },
  { id: 'shopping',        label: 'Shopping',           description: 'Fiches produits Google Shopping',           color: '#06B6D4', requiresSetup: 'Google Merchant Center requis' },
  { id: 'local',           label: 'Pack Local',         description: 'Google Maps et résultats locaux',           color: '#22C55E', requiresSetup: 'Google Business Profile requis' },
  { id: 'ai_overview',     label: 'AI Overview',        description: 'Résumés IA dans la SERP Google',            color: '#A855F7' },
  { id: 'ai_mode',         label: 'AI Mode',            description: 'Mode conversationnel Google (SGE)',          color: '#EC4899' },
]

export type SurfaceStatus = 'actif' | 'opportunite' | 'indisponible' | 'non-configure'

export interface SurfaceData {
  id: GoogleSurfaceId
  status: SurfaceStatus
  score: number         // visibilité 0-100
  clicks: number
  impressions: number
  ctr: number
  pagesCount: number    // nb de pages présentes sur cette surface
  topPage: string | null
}

export interface SurfacesResult {
  projectId: string
  globalScore: number
  surfaces: SurfaceData[]
  opportunities: GoogleSurfaceId[]  // surfaces à fort potentiel non exploitées
  checkedAt: string
}
