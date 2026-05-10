import { NextRequest, NextResponse } from 'next/server'
import type { AuditIssue, AuditResult } from '@/types/audit'

// Génère un audit simulé cohérent basé sur l'URL du projet
function simulateAudit(projectId: string, siteUrl: string): AuditResult {
  const seed = projectId.split('').reduce((a, c) => a + c.charCodeAt(0), 0)
  const rng = (n: number) => {
    const x = Math.sin(seed + n) * 10000
    return x - Math.floor(x)
  }

  const breakdown = {
    technique: Math.round(50 + rng(1) * 45),
    contenu: Math.round(45 + rng(2) * 50),
    performance: Math.round(40 + rng(3) * 55),
    maillage: Math.round(35 + rng(4) * 60),
    geo: Math.round(20 + rng(5) * 50),
  }
  const score = Math.round(
    Object.values(breakdown).reduce((a, b) => a + b, 0) / Object.values(breakdown).length
  )

  const allIssues: AuditIssue[] = [
    {
      id: 'missing-meta-desc',
      priority: 'high',
      category: 'contenu',
      title: 'Meta descriptions manquantes',
      description: '23 pages n\'ont pas de meta description définie.',
      pages: ['/blog/article-1', '/blog/article-2', '/produits/categorie-a'],
      recommendation: 'Rédigez des meta descriptions uniques de 150-160 caractères incluant le mot-clé principal et un appel à l\'action.',
    },
    {
      id: 'slow-lcp',
      priority: 'critical',
      category: 'performance',
      title: 'LCP trop lent (> 4s)',
      description: 'Le Largest Contentful Paint dépasse 4 secondes sur mobile pour 40% des pages.',
      pages: ['/', '/produits', '/blog'],
      recommendation: 'Optimisez vos images (WebP, lazy-load), activez un CDN et réduisez le TTFB serveur.',
    },
    {
      id: 'missing-schema',
      priority: 'medium',
      category: 'geo',
      title: 'Schémas Schema.org absents',
      description: 'Aucun balisage structuré détecté. Les moteurs IA ne peuvent pas extraire vos entités.',
      pages: ['/'],
      recommendation: 'Implémentez les schémas Organization, WebSite, et les schémas métier adaptés (Product, LocalBusiness, FAQ…).',
    },
    {
      id: 'broken-links',
      priority: 'high',
      category: 'technique',
      title: 'Liens internes cassés',
      description: '8 liens internes pointent vers des pages en erreur 404.',
      pages: ['/a-propos', '/blog/archive'],
      recommendation: 'Corrigez ou supprimez les liens brisés. Mettez en place des redirections 301 si les pages ont été déplacées.',
    },
    {
      id: 'thin-content',
      priority: 'medium',
      category: 'contenu',
      title: 'Contenu insuffisant',
      description: '15 pages contiennent moins de 300 mots, signalant un risque de "thin content".',
      pages: ['/faq', '/cgv', '/mentions-legales'],
      recommendation: 'Enrichissez ces pages ou consolidez le contenu. Utilisez rel=noindex pour les pages purement fonctionnelles.',
    },
    {
      id: 'no-sitemap',
      priority: 'medium',
      category: 'technique',
      title: 'Sitemap XML non soumis',
      description: 'Aucun sitemap XML n\'a été soumis à Google Search Console.',
      pages: ['/sitemap.xml'],
      recommendation: 'Générez et soumettez un sitemap XML dans Google Search Console pour faciliter le crawl.',
    },
    {
      id: 'orphan-pages',
      priority: 'low',
      category: 'maillage',
      title: 'Pages orphelines détectées',
      description: '11 pages ne reçoivent aucun lien interne et sont difficiles à crawler.',
      pages: ['/blog/post-ancien', '/landing/promo-2023'],
      recommendation: 'Liez ces pages depuis des pages à fort PageRank ou supprimez-les si elles ne sont plus pertinentes.',
    },
    {
      id: 'missing-llm-txt',
      priority: 'medium',
      category: 'geo',
      title: 'Fichier llms.txt absent',
      description: 'Le fichier llms.txt permettant aux LLMs de comprendre votre site est manquant.',
      pages: ['/llms.txt'],
      recommendation: 'Créez un fichier llms.txt à la racine décrivant vos contenus, entités et expertise.',
    },
  ]

  // Sélection des issues basée sur les scores
  const selectedIssues = allIssues.filter((_, i) => rng(i + 10) > 0.3)

  return {
    id: `audit_${projectId}_${Date.now()}`,
    projectId,
    status: 'completed',
    score,
    breakdown,
    issues: selectedIssues,
    pagesCount: Math.round(40 + rng(20) * 160),
    createdAt: new Date().toISOString(),
  }
}

export async function POST(req: NextRequest) {
  const { projectId, siteUrl } = await req.json()
  if (!projectId || !siteUrl) {
    return NextResponse.json({ error: 'projectId et siteUrl requis' }, { status: 400 })
  }

  // Simulation d'un délai de crawl
  await new Promise((resolve) => setTimeout(resolve, 1800))

  const result = simulateAudit(projectId, siteUrl)
  return NextResponse.json(result)
}
