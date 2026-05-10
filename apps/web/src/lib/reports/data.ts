import type { Project } from '@/contexts/project-context'

export type ReportType = 'mensuel' | 'audit' | 'geo' | 'quickwins' | 'full'

// --- Seeded RNG ---
function rng(seed: number) {
  return (offset: number) => {
    const x = Math.sin(seed * 9301 + offset * 49297 + 233421) * 100000
    return x - Math.floor(x)
  }
}

function seedFromProject(project: Project): number {
  return project.id.split('').reduce((a, c) => a + c.charCodeAt(0), 0)
}

// --- Types de données rapport ---
export interface MensuelData {
  type: 'mensuel'
  period: string
  clicks: number; clicksEvol: number
  impressions: number; impressionsEvol: number
  avgCtr: number; ctrEvol: number
  avgPosition: number; positionEvol: number
  topKeywords: { keyword: string; position: number; clicks: number; trend: 'hausse' | 'stable' | 'baisse' }[]
  highlights: string[]
}

export interface AuditData {
  type: 'audit'
  date: string
  global: number
  scores: { technique: number; contenu: number; performance: number; maillage: number; geoReadiness: number }
  issues: { priority: 'haute' | 'moyenne' | 'faible'; title: string; count: number }[]
  recommendations: string[]
}

export interface GeoData {
  type: 'geo'
  date: string
  global: number
  presence: number; pertinence: number; profondeur: number
  byLLM: { llm: string; score: number }[]
  opportunities: string[]
}

export interface QuickwinsData {
  type: 'quickwins'
  date: string
  actions: { title: string; impact: 'Haute' | 'Moyenne' | 'Faible'; effort: 'Faible' | 'Moyen' | 'Élevé'; delay: string; gain: string }[]
}

export type ReportData = MensuelData | AuditData | GeoData | QuickwinsData

export interface FullReportData {
  type: 'full'
  mensuel: MensuelData
  audit: AuditData
  geo: GeoData
  quickwins: QuickwinsData
}

// --- Générateurs ---
export function genMensuel(project: Project): MensuelData {
  const r = rng(seedFromProject(project))
  const now = new Date()
  const period = now.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })

  const KEYWORDS = [
    'outil seo gratuit', 'audit seo', 'analyse de site', 'mots-clés longue traîne',
    'backlinks naturels', 'core web vitals', 'seo local', 'schema markup',
  ]

  return {
    type: 'mensuel',
    period,
    clicks: Math.round(5000 + r(1) * 20000),
    clicksEvol: parseFloat(((r(2) * 30) - 10).toFixed(1)),
    impressions: Math.round(40000 + r(3) * 150000),
    impressionsEvol: parseFloat(((r(4) * 25) - 5).toFixed(1)),
    avgCtr: parseFloat((5 + r(5) * 15).toFixed(1)),
    ctrEvol: parseFloat(((r(6) * 4) - 2).toFixed(1)),
    avgPosition: parseFloat((8 + r(7) * 25).toFixed(1)),
    positionEvol: parseFloat(((r(8) * 6) - 4).toFixed(1)),
    topKeywords: KEYWORDS.slice(0, 5).map((kw, i) => ({
      keyword: kw,
      position: Math.round(1 + r(10 + i) * 30),
      clicks: Math.round(200 + r(20 + i) * 2000),
      trend: r(30 + i) > 0.6 ? 'hausse' : r(30 + i) > 0.3 ? 'stable' : 'baisse',
    })),
    highlights: [
      `+${Math.round(r(40) * 15 + 3)}% de trafic organique ce mois`,
      `${Math.round(r(41) * 8 + 2)} nouveaux mots-clés en top 10`,
      `Core Web Vitals : ${r(42) > 0.5 ? 'Bons sur tous les critères' : 'LCP à améliorer'}`,
    ],
  }
}

export function genAudit(project: Project): AuditData {
  const r = rng(seedFromProject(project) + 1)

  return {
    type: 'audit',
    date: new Date().toLocaleDateString('fr-FR'),
    global: Math.round(50 + r(1) * 40),
    scores: {
      technique: Math.round(45 + r(2) * 45),
      contenu: Math.round(50 + r(3) * 45),
      performance: Math.round(40 + r(4) * 50),
      maillage: Math.round(55 + r(5) * 40),
      geoReadiness: Math.round(35 + r(6) * 55),
    },
    issues: [
      { priority: 'haute',   title: 'Balises title dupliquées',         count: Math.round(2 + r(10) * 12) },
      { priority: 'haute',   title: 'Pages sans meta description',      count: Math.round(3 + r(11) * 20) },
      { priority: 'moyenne', title: 'Images sans attribut alt',         count: Math.round(5 + r(12) * 30) },
      { priority: 'moyenne', title: 'Liens internes brisés',            count: Math.round(1 + r(13) * 8) },
      { priority: 'faible',  title: 'Redirections en chaîne',           count: Math.round(0 + r(14) * 5) },
      { priority: 'faible',  title: 'Contenu trop court (< 300 mots)', count: Math.round(2 + r(15) * 15) },
    ],
    recommendations: [
      'Corriger les balises title dupliquées en priorité',
      'Rédiger des meta descriptions uniques pour chaque page',
      'Ajouter des alt text descriptifs sur toutes les images',
      'Audit de maillage interne : renforcer les pages piliers',
      'Améliorer le LCP via la compression des images',
    ],
  }
}

export function genGeo(project: Project): GeoData {
  const r = rng(seedFromProject(project) + 2)
  const LLMS = ['ChatGPT', 'Gemini', 'Perplexity', 'Mistral', 'DeepSeek', 'Copilot']

  return {
    type: 'geo',
    date: new Date().toLocaleDateString('fr-FR'),
    global: Math.round(35 + r(1) * 55),
    presence: Math.round(30 + r(2) * 60),
    pertinence: Math.round(25 + r(3) * 65),
    profondeur: Math.round(20 + r(4) * 70),
    byLLM: LLMS.map((llm, i) => ({
      llm,
      score: Math.round(20 + r(10 + i) * 70),
    })).sort((a, b) => b.score - a.score),
    opportunities: [
      'Publier du contenu structuré (FAQ schema) pour améliorer la présence dans Perplexity',
      'Renforcer les mentions de marque avec des définitions claires',
      'Créer des articles de synthèse citatables par les LLMs',
      'Optimiser les pages "À propos" et "Expertise" pour l\'autorité IA',
    ],
  }
}

export function genQuickwins(project: Project): QuickwinsData {
  const r = rng(seedFromProject(project) + 3)
  void r

  return {
    type: 'quickwins',
    date: new Date().toLocaleDateString('fr-FR'),
    actions: [
      { title: 'Optimiser les balises title des 10 pages les plus visitées', impact: 'Haute', effort: 'Faible', delay: '1 jour',  gain: '+8-15% CTR' },
      { title: 'Rédiger des meta descriptions manquantes (top 20 pages)',   impact: 'Haute', effort: 'Faible', delay: '2 jours', gain: '+5-10% CTR' },
      { title: 'Compresser les images > 200 Ko (LCP)',                       impact: 'Haute', effort: 'Faible', delay: '1 jour',  gain: '+0.5 LCP' },
      { title: 'Ajouter le schema FAQ sur les pages questions',              impact: 'Haute', effort: 'Moyen',  delay: '3 jours', gain: 'Featured snippet' },
      { title: 'Créer du maillage interne depuis les pages piliers',         impact: 'Haute', effort: 'Moyen',  delay: '1 semaine', gain: '+jus SEO' },
      { title: 'Consolider les contenus dupliqués (canonical)',              impact: 'Moyenne', effort: 'Moyen', delay: '3 jours', gain: '-cannib.' },
      { title: 'Activer le cache navigateur sur les assets statiques',       impact: 'Moyenne', effort: 'Faible', delay: '1 jour', gain: '+perf.' },
      { title: 'Ajouter des données structurées Organisation/Product',      impact: 'Moyenne', effort: 'Moyen', delay: '2 jours', gain: 'Rich results' },
      { title: 'Corriger les redirections en chaîne (3+)',                   impact: 'Faible', effort: 'Faible', delay: '1 jour', gain: '-crawl waste' },
      { title: 'Améliorer les alt text des images clés',                     impact: 'Faible', effort: 'Faible', delay: '1 jour', gain: 'Trafic images' },
    ],
  }
}

export function genReportData(type: ReportType, project: Project): ReportData | FullReportData {
  if (type === 'full') {
    return {
      type: 'full',
      mensuel: genMensuel(project),
      audit: genAudit(project),
      geo: genGeo(project),
      quickwins: genQuickwins(project),
    }
  }
  if (type === 'mensuel')  return genMensuel(project)
  if (type === 'audit')    return genAudit(project)
  if (type === 'geo')      return genGeo(project)
  return genQuickwins(project)
}
