import type { Intent } from './keywords'

export type ContentLength = 'court' | 'moyen' | 'long' | 'pilier'

export const CONTENT_LENGTH_CONFIG: Record<ContentLength, { label: string; words: string }> = {
  court:  { label: 'Court',       words: '500–800 mots' },
  moyen:  { label: 'Moyen',       words: '800–1 500 mots' },
  long:   { label: 'Long',        words: '1 500–3 000 mots' },
  pilier: { label: 'Pilier/Hub',  words: '3 000+ mots' },
}

export type ContentAngle =
  | 'guide-complet'
  | 'tutoriel-pas-a-pas'
  | 'comparatif'
  | 'liste-top'
  | 'etude-de-cas'
  | 'definition'
  | 'opinion-expert'

export const CONTENT_ANGLE_LABELS: Record<ContentAngle, string> = {
  'guide-complet':      'Guide complet',
  'tutoriel-pas-a-pas': 'Tutoriel pas à pas',
  'comparatif':         'Comparatif',
  'liste-top':          'Liste / Top X',
  'etude-de-cas':       'Étude de cas',
  'definition':         'Définition / Lexique',
  'opinion-expert':     "Opinion d'expert",
}

export interface BriefInput {
  keyword: string
  secondaryKeywords: string[]
  intent: Intent
  length: ContentLength
  angle: ContentAngle
  audience: string
  competitors: string[]
}

export interface SavedBrief {
  id: string
  keyword: string
  angle: ContentAngle
  length: ContentLength
  brief: string          // texte markdown généré
  createdAt: string
  projectId: string
}

export interface ContentScore {
  overall: number        // 0-100
  keywordDensity: number // % occurrence du mot-clé
  readability: number    // score Flesch adapté /100
  wordCount: number
  sentenceCount: number
  avgSentenceLength: number
  h2Count: number
  h3Count: number
  hasIntroduction: boolean
  hasConclusion: boolean
  suggestions: string[]
}
