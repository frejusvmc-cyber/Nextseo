import { NextRequest, NextResponse } from 'next/server'
import type { SurfaceData, SurfacesResult, GoogleSurfaceId } from '@/types/surfaces'
import { SURFACE_CONFIGS } from '@/types/surfaces'

function seededRng(seed: number) {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff
    return (s >>> 0) / 0xffffffff
  }
}

function generateSurfaces(projectId: string, siteUrl: string, businessType: string): SurfacesResult {
  const seed = projectId.split('').reduce((a, c) => a + c.charCodeAt(0), 0)
  const rng = seededRng(seed)
  const domain = new URL(siteUrl).hostname

  // Probabilité d'être actif selon le type de business
  const BUSINESS_BOOSTS: Record<string, Partial<Record<GoogleSurfaceId, number>>> = {
    'e-commerce': { shopping: 0.85, images: 0.7, web: 0.9 },
    'local':      { local: 0.9, people_also_ask: 0.6, web: 0.85 },
    'media':      { news: 0.8, discover: 0.7, featured_snippet: 0.65 },
    'saas':       { web: 0.9, featured_snippet: 0.5, ai_overview: 0.55 },
  }
  const boosts = BUSINESS_BOOSTS[businessType] ?? {}

  const surfaces: SurfaceData[] = SURFACE_CONFIGS.map((cfg) => {
    const baseProb = boosts[cfg.id] ?? 0.4
    const prob = Math.min(0.95, baseProb + (rng() * 0.2 - 0.1))
    const isActive = rng() < prob
    const hasSetup = !cfg.requiresSetup || rng() > 0.4

    if (!isActive || !hasSetup) {
      const status = !hasSetup ? 'non-configure' : rng() > 0.5 ? 'opportunite' : 'indisponible'
      return {
        id: cfg.id,
        status,
        score: 0,
        clicks: 0,
        impressions: 0,
        ctr: 0,
        pagesCount: 0,
        topPage: null,
      }
    }

    const score = Math.round(20 + rng() * 75)
    const impressions = Math.round(1000 + rng() * 40000)
    const ctr = parseFloat((0.5 + rng() * 15).toFixed(1))
    const clicks = Math.round(impressions * ctr / 100)
    const pages = Math.round(1 + rng() * 20)

    const TOP_PAGES = ['/', '/blog/article-principal', '/produits', '/services', '/a-propos', '/contact']
    const topPage = TOP_PAGES[Math.floor(rng() * TOP_PAGES.length)]

    return {
      id: cfg.id,
      status: 'actif',
      score,
      clicks,
      impressions,
      ctr,
      pagesCount: pages,
      topPage: `${domain}${topPage}`,
    }
  })

  const activeSurfaces = surfaces.filter((s) => s.status === 'actif')
  const globalScore = activeSurfaces.length > 0
    ? Math.round(activeSurfaces.reduce((s, x) => s + x.score, 0) / SURFACE_CONFIGS.length)
    : 0

  const opportunities = surfaces
    .filter((s) => s.status === 'opportunite' || (s.status === 'non-configure' && !SURFACE_CONFIGS.find((c) => c.id === s.id)?.requiresSetup))
    .map((s) => s.id)

  return {
    projectId,
    globalScore,
    surfaces,
    opportunities,
    checkedAt: new Date().toISOString(),
  }
}

export async function POST(req: NextRequest) {
  const { projectId, siteUrl, businessType } = await req.json()
  if (!projectId || !siteUrl) {
    return NextResponse.json({ error: 'projectId et siteUrl requis' }, { status: 400 })
  }
  await new Promise((r) => setTimeout(r, 600))
  return NextResponse.json(generateSurfaces(projectId, siteUrl, businessType ?? 'generic'))
}
