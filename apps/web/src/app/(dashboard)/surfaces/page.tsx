'use client'

import { useState, useEffect } from 'react'
import { useProject } from '@/contexts/project-context'
import { cn } from '@/lib/utils'
import { SURFACE_CONFIGS } from '@/types/surfaces'
import type { SurfacesResult, SurfaceData, SurfaceStatus } from '@/types/surfaces'

const STATUS_CONFIG: Record<SurfaceStatus, { label: string; color: string; dot: string }> = {
  actif:           { label: 'Actif',          color: 'text-success', dot: 'bg-success' },
  opportunite:     { label: 'Opportunité',     color: 'text-accent',  dot: 'bg-accent' },
  indisponible:    { label: 'Indisponible',    color: 'text-muted',   dot: 'bg-border' },
  'non-configure': { label: 'Non configuré',   color: 'text-muted',   dot: 'bg-border' },
}

function fmt(n: number) {
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M'
  if (n >= 1000) return (n / 1000).toFixed(1) + 'k'
  return n.toString()
}

// Radar chart SVG — 10 axes pour les 10 surfaces
function RadarChart({ surfaces, data }: { surfaces: typeof SURFACE_CONFIGS; data: SurfaceData[] }) {
  const N = surfaces.length
  const CX = 120
  const CY = 120
  const R = 90

  const angleOf = (i: number) => (i / N) * 2 * Math.PI - Math.PI / 2

  const point = (i: number, ratio: number) => {
    const a = angleOf(i)
    return { x: CX + R * ratio * Math.cos(a), y: CY + R * ratio * Math.sin(a) }
  }

  const gridLevels = [0.25, 0.5, 0.75, 1]
  const activeData = surfaces.map((s) => {
    const d = data.find((x) => x.id === s.id)
    return d?.status === 'actif' ? d.score / 100 : 0
  })

  const polyPoints = activeData.map((v, i) => {
    const p = point(i, v)
    return `${p.x},${p.y}`
  }).join(' ')

  return (
    <svg viewBox="0 0 240 240" className="w-full max-w-[280px]">
      {/* Grilles */}
      {gridLevels.map((level) => (
        <polygon
          key={level}
          points={surfaces.map((_, i) => { const p = point(i, level); return `${p.x},${p.y}` }).join(' ')}
          fill="none"
          stroke="#2A2A2A"
          strokeWidth="0.5"
        />
      ))}

      {/* Axes */}
      {surfaces.map((_, i) => {
        const outer = point(i, 1)
        return <line key={i} x1={CX} y1={CY} x2={outer.x} y2={outer.y} stroke="#2A2A2A" strokeWidth="0.5" />
      })}

      {/* Données */}
      <polygon points={polyPoints} fill="#F5C518" fillOpacity="0.15" stroke="#F5C518" strokeWidth="1.5" />

      {/* Labels */}
      {surfaces.map((s, i) => {
        const angle = angleOf(i)
        const lx = CX + (R + 18) * Math.cos(angle)
        const ly = CY + (R + 18) * Math.sin(angle)
        const anchor = Math.abs(Math.cos(angle)) < 0.15 ? 'middle' : Math.cos(angle) > 0 ? 'start' : 'end'
        const d = data.find((x) => x.id === s.id)
        const isActive = d?.status === 'actif'
        return (
          <text
            key={s.id}
            x={lx}
            y={ly}
            textAnchor={anchor}
            dominantBaseline="middle"
            fontSize="7"
            fill={isActive ? '#FAFAFA' : '#555'}
          >
            {s.label.split(' ').map((word, wi) => (
              <tspan key={wi} x={lx} dy={wi === 0 ? 0 : 9}>{word}</tspan>
            ))}
          </text>
        )
      })}

      {/* Points */}
      {activeData.map((v, i) => {
        if (v === 0) return null
        const p = point(i, v)
        return <circle key={i} cx={p.x} cy={p.y} r="3" fill="#F5C518" />
      })}
    </svg>
  )
}

export default function SurfacesPage() {
  const { activeProject } = useProject()
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<SurfacesResult | null>(null)
  const [filter, setFilter] = useState<SurfaceStatus | 'tous'>('tous')

  const load = async () => {
    if (!activeProject) return
    setLoading(true)
    try {
      const res = await fetch('/api/surfaces', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: activeProject.id,
          siteUrl: activeProject.siteUrl,
          businessType: activeProject.businessType,
        }),
      })
      setResult(await res.json())
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (activeProject) load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeProject?.id])

  if (!activeProject) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
        <LayersIcon className="h-10 w-10 text-muted/40" />
        <div>
          <h2 className="text-lg font-medium text-foreground">Aucun projet</h2>
          <p className="mt-1 text-sm text-muted">Sélectionnez un projet pour voir vos surfaces Google.</p>
        </div>
      </div>
    )
  }

  const filteredSurfaces = result
    ? SURFACE_CONFIGS.filter((s) => {
        const d = result.surfaces.find((x) => x.id === s.id)
        return filter === 'tous' || d?.status === filter
      })
    : []

  const activeSurfaces = result?.surfaces.filter((s) => s.status === 'actif') ?? []
  const totalClicks = activeSurfaces.reduce((s, x) => s + x.clicks, 0)

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-medium text-foreground">Surfaces Google</h1>
          <p className="mt-0.5 text-sm text-muted">{activeProject.name} · Visibilité sur toutes les surfaces</p>
        </div>
        <button
          onClick={load}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-sm text-muted transition-colors hover:border-accent hover:text-foreground disabled:opacity-40"
        >
          <RefreshIcon className={cn('h-4 w-4', loading && 'animate-spin')} />
          Actualiser
        </button>
      </div>

      {loading && !result && (
        <div className="flex items-center gap-3 rounded-lg border border-border bg-surface p-5">
          <RefreshIcon className="h-5 w-5 animate-spin text-accent shrink-0" />
          <p className="text-sm text-foreground">Analyse des surfaces Google…</p>
        </div>
      )}

      {result && (
        <>
          {/* Score global + radar */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {/* Radar */}
            <div className="rounded-lg border border-border bg-surface p-5 flex flex-col items-center">
              <h2 className="mb-3 self-start text-sm font-medium text-foreground">Couverture des surfaces</h2>
              <RadarChart surfaces={SURFACE_CONFIGS} data={result.surfaces} />
            </div>

            {/* Métriques */}
            <div className="lg:col-span-2 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4 content-start">
              <BigStat
                label="Score global"
                value={result.globalScore.toString()}
                unit="/100"
                color={result.globalScore >= 60 ? 'text-success' : result.globalScore >= 35 ? 'text-accent' : 'text-error'}
              />
              <BigStat label="Surfaces actives" value={activeSurfaces.length.toString()} unit={`/ ${SURFACE_CONFIGS.length}`} />
              <BigStat label="Clics totaux" value={fmt(totalClicks)} unit="/mois" />
              <BigStat label="Opportunités" value={result.opportunities.length.toString()} unit="surfaces" color="text-accent" />

              {/* Répartition clics par surface */}
              <div className="col-span-2 sm:col-span-4 lg:col-span-2 xl:col-span-4 rounded-lg border border-border bg-background p-4">
                <p className="mb-3 text-xs font-medium text-muted">Répartition des clics</p>
                <div className="space-y-2">
                  {activeSurfaces
                    .sort((a, b) => b.clicks - a.clicks)
                    .slice(0, 5)
                    .map((s) => {
                      const cfg = SURFACE_CONFIGS.find((c) => c.id === s.id)!
                      const pct = totalClicks > 0 ? (s.clicks / totalClicks) * 100 : 0
                      return (
                        <div key={s.id} className="flex items-center gap-3">
                          <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: cfg.color }} />
                          <span className="w-28 shrink-0 text-xs text-muted">{cfg.label}</span>
                          <div className="flex-1 overflow-hidden rounded-full bg-border h-1.5">
                            <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: cfg.color }} />
                          </div>
                          <span className="w-12 text-right text-xs text-muted">{fmt(s.clicks)}</span>
                        </div>
                      )
                    })}
                </div>
              </div>
            </div>
          </div>

          {/* Filtres */}
          <div className="flex flex-wrap gap-2">
            {(['tous', 'actif', 'opportunite', 'non-configure', 'indisponible'] as const).map((f) => {
              const count = f === 'tous'
                ? SURFACE_CONFIGS.length
                : result.surfaces.filter((s) => s.status === f).length
              return (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={cn(
                    'flex items-center gap-1.5 rounded-full px-3 py-1 text-xs transition-colors',
                    filter === f ? 'bg-accent text-background' : 'border border-border bg-surface text-muted hover:text-foreground'
                  )}
                >
                  {f === 'tous' ? 'Toutes' : STATUS_CONFIG[f].label}
                  <span className={cn('rounded-full px-1.5 py-0.5 text-xs', filter === f ? 'bg-background/20' : 'bg-border')}>
                    {count}
                  </span>
                </button>
              )
            })}
          </div>

          {/* Cards surfaces */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredSurfaces.map((cfg) => {
              const d = result.surfaces.find((x) => x.id === cfg.id)!
              const statusCfg = STATUS_CONFIG[d.status]
              const isActive = d.status === 'actif'
              const isOpp = d.status === 'opportunite'

              return (
                <div
                  key={cfg.id}
                  className={cn(
                    'rounded-lg border bg-surface p-4 transition-colors',
                    isOpp ? 'border-accent/30' : 'border-border'
                  )}
                >
                  {/* Header */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: cfg.color }} />
                      <span className="text-sm font-medium text-foreground">{cfg.label}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className={cn('h-1.5 w-1.5 rounded-full', statusCfg.dot)} />
                      <span className={cn('text-xs', statusCfg.color)}>{statusCfg.label}</span>
                    </div>
                  </div>

                  <p className="text-xs text-muted mb-3">{cfg.description}</p>

                  {isActive ? (
                    <>
                      {/* Score */}
                      <div className="mb-3">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs text-muted">Visibilité</span>
                          <span className={cn('text-sm font-bold', d.score >= 60 ? 'text-success' : d.score >= 35 ? 'text-accent' : 'text-error')}>
                            {d.score}
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-border">
                          <div
                            className={cn('h-full rounded-full', d.score >= 60 ? 'bg-success' : d.score >= 35 ? 'bg-accent' : 'bg-error')}
                            style={{ width: `${d.score}%` }}
                          />
                        </div>
                      </div>

                      {/* Métriques */}
                      <div className="grid grid-cols-3 gap-1 text-center">
                        <div>
                          <p className="text-xs font-medium text-foreground">{fmt(d.clicks)}</p>
                          <p className="text-xs text-muted">clics</p>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-foreground">{fmt(d.impressions)}</p>
                          <p className="text-xs text-muted">impr.</p>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-foreground">{d.ctr}%</p>
                          <p className="text-xs text-muted">CTR</p>
                        </div>
                      </div>

                      {d.topPage && (
                        <p className="mt-2 truncate text-xs text-muted">
                          Top : <span className="font-mono text-accent">{d.topPage.replace(/^https?:\/\//, '')}</span>
                        </p>
                      )}
                    </>
                  ) : (
                    <div className="rounded-lg border border-dashed border-border bg-background/50 p-3 text-center">
                      {isOpp ? (
                        <>
                          <p className="text-xs font-medium text-accent">Potentiel non exploité</p>
                          <p className="mt-0.5 text-xs text-muted">Optimisez pour gagner cette surface</p>
                        </>
                      ) : (
                        <>
                          {cfg.requiresSetup && (
                            <p className="text-xs text-muted">{cfg.requiresSetup}</p>
                          )}
                        </>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}

function BigStat({ label, value, unit, color }: { label: string; value: string; unit: string; color?: string }) {
  return (
    <div className="rounded-lg border border-border bg-background p-4">
      <p className="text-xs text-muted">{label}</p>
      <p className={cn('mt-1 text-2xl font-bold', color ?? 'text-foreground')}>
        {value}<span className="ml-1 text-sm font-normal text-muted">{unit}</span>
      </p>
    </div>
  )
}

function LayersIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2 2 7l10 5 10-5-10-5z" /><path d="m2 17 10 5 10-5" /><path d="m2 12 10 5 10-5" />
    </svg>
  )
}

function RefreshIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
      <path d="M21 3v5h-5" />
      <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
      <path d="M8 16H3v5" />
    </svg>
  )
}
