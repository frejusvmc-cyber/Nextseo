'use client'

import { useState } from 'react'
import { useProject } from '@/contexts/project-context'
import { cn } from '@/lib/utils'
import type { KeywordResult, Keyword, Intent, Trend, SerpFeature } from '@/types/keywords'

const INTENT_CONFIG: Record<Intent, { label: string; color: string; bg: string }> = {
  informationnel:  { label: 'Info',    color: 'text-info',    bg: 'bg-info/10' },
  navigationnel:   { label: 'Nav',     color: 'text-muted',   bg: 'bg-surface' },
  commercial:      { label: 'Compar.', color: 'text-accent',  bg: 'bg-accent/10' },
  transactionnel:  { label: 'Transac.',color: 'text-success', bg: 'bg-success/10' },
}

const SERP_LABELS: Partial<Record<SerpFeature, string>> = {
  featured_snippet: 'FS',
  people_also_ask:  'PAA',
  shopping:         'Shop',
  images:           'Img',
  news:             'News',
  ai_overview:      'AI',
  video:            'Vid',
  local_pack:       'Local',
}

type SortKey = 'volume' | 'difficulty' | 'cpc' | 'currentPosition'
type FilterIntent = Intent | 'tous'

const SEED_SUGGESTIONS = ['seo', 'référencement', 'audit seo', 'agence seo', 'mots-clés', 'backlinks', 'google analytics']

function fmt(n: number) {
  if (n >= 1000) return (n / 1000).toFixed(1) + 'k'
  return n.toString()
}

function diffColor(d: number) {
  return d <= 30 ? 'text-success' : d <= 60 ? 'text-accent' : 'text-error'
}
function diffBar(d: number) {
  return d <= 30 ? 'bg-success' : d <= 60 ? 'bg-accent' : 'bg-error'
}

export default function KeywordsPage() {
  const { activeProject } = useProject()
  const [seed, setSeed] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<KeywordResult | null>(null)
  const [activeTab, setActiveTab] = useState<'table' | 'clusters' | 'opportunities'>('table')
  const [sortKey, setSortKey] = useState<SortKey>('volume')
  const [sortAsc, setSortAsc] = useState(false)
  const [filterIntent, setFilterIntent] = useState<FilterIntent>('tous')

  const search = async (term?: string) => {
    const q = (term ?? seed).trim()
    if (!q || !activeProject) return
    setSeed(q)
    setLoading(true)
    try {
      const res = await fetch('/api/keywords', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId: activeProject.id, siteUrl: activeProject.siteUrl, seed: q }),
      })
      setResult(await res.json())
      setActiveTab('table')
    } finally {
      setLoading(false)
    }
  }

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc((v) => !v)
    else { setSortKey(key); setSortAsc(false) }
  }

  const filteredKeywords = (result?.keywords ?? [])
    .filter((k) => filterIntent === 'tous' || k.intent === filterIntent)
    .sort((a, b) => {
      const av = sortKey === 'currentPosition' ? (a.currentPosition ?? 999) : (a[sortKey] as number)
      const bv = sortKey === 'currentPosition' ? (b.currentPosition ?? 999) : (b[sortKey] as number)
      return sortAsc ? av - bv : bv - av
    })

  const opportunities = result?.keywords.filter(
    (k) => k.difficulty <= 35 && k.volume >= 200 && (!k.currentPosition || k.currentPosition > 10)
  ).sort((a, b) => b.volume - a.volume) ?? []

  if (!activeProject) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
        <SearchIcon className="h-10 w-10 text-muted/40" />
        <div>
          <h2 className="text-lg font-medium text-foreground">Aucun projet</h2>
          <p className="mt-1 text-sm text-muted">Sélectionnez un projet pour rechercher des mots-clés.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {/* En-tête + barre de recherche */}
      <div>
        <h1 className="text-2xl font-medium text-foreground">Mots-clés</h1>
        <p className="mt-0.5 text-sm text-muted">{activeProject.name} · Recherche et analyse sémantique</p>
      </div>

      <div className="flex gap-2">
        <div className="relative flex-1">
          <SearchIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            value={seed}
            onChange={(e) => setSeed(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && search()}
            placeholder="Entrez un mot-clé de départ…"
            className="w-full rounded-lg border border-border bg-surface py-2.5 pl-9 pr-4 text-sm text-foreground placeholder:text-muted/50 focus:border-accent focus:outline-none"
          />
        </div>
        <button
          onClick={() => search()}
          disabled={!seed.trim() || loading}
          className="flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-background transition-colors hover:bg-accent-hover disabled:opacity-40"
        >
          {loading ? <SpinnerIcon className="h-4 w-4 animate-spin" /> : <SearchIcon className="h-4 w-4" />}
          Analyser
        </button>
      </div>

      {/* Suggestions */}
      {!result && !loading && (
        <div className="space-y-3">
          <p className="text-xs text-muted">Suggestions rapides :</p>
          <div className="flex flex-wrap gap-2">
            {SEED_SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => search(s)}
                className="rounded-full border border-border bg-surface px-3 py-1.5 text-xs text-muted transition-colors hover:border-accent hover:text-foreground"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Chargement */}
      {loading && (
        <div className="flex items-center gap-3 rounded-lg border border-border bg-surface p-5">
          <SpinnerIcon className="h-5 w-5 animate-spin text-accent shrink-0" />
          <div>
            <p className="text-sm font-medium text-foreground">Analyse sémantique en cours…</p>
            <p className="text-xs text-muted">Génération des variantes et métriques pour « {seed} »</p>
          </div>
        </div>
      )}

      {/* Résultats */}
      {result && !loading && (
        <>
          {/* Stats résumé */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <StatCard label="Mots-clés" value={result.keywords.length.toString()} />
            <StatCard label="Volume total" value={fmt(result.keywords.reduce((s, k) => s + k.volume, 0)) + '/mois'} />
            <StatCard label="Positionnés" value={`${result.keywords.filter((k) => k.currentPosition).length}`} sub={`dans le top 20`} />
            <StatCard label="Opportunités" value={opportunities.length.toString()} sub="diff. < 35, vol. > 200" accent />
          </div>

          {/* Onglets */}
          <div className="flex gap-1 border-b border-border">
            {(['table', 'clusters', 'opportunities'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={cn(
                  'px-4 py-2.5 text-sm transition-colors',
                  activeTab === tab ? 'border-b-2 border-accent text-accent' : 'text-muted hover:text-foreground'
                )}
              >
                {{ table: 'Tableau', clusters: 'Clusters', opportunities: `Opportunités (${opportunities.length})` }[tab]}
              </button>
            ))}
          </div>

          {/* Tableau */}
          {activeTab === 'table' && (
            <>
              {/* Filtres */}
              <div className="flex flex-wrap gap-2">
                {(['tous', 'informationnel', 'commercial', 'transactionnel', 'navigationnel'] as const).map((intent) => (
                  <button
                    key={intent}
                    onClick={() => setFilterIntent(intent)}
                    className={cn(
                      'rounded-full px-3 py-1 text-xs transition-colors',
                      filterIntent === intent
                        ? 'bg-accent text-background'
                        : 'border border-border bg-surface text-muted hover:text-foreground'
                    )}
                  >
                    {intent === 'tous' ? 'Tous' : INTENT_CONFIG[intent].label}
                    {intent !== 'tous' && (
                      <span className="ml-1 text-muted">({result.keywords.filter((k) => k.intent === intent).length})</span>
                    )}
                  </button>
                ))}
              </div>

              <div className="overflow-x-auto rounded-lg border border-border">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-border bg-surface">
                      <th className="px-4 py-3 text-left font-medium text-muted min-w-[200px]">Mot-clé</th>
                      <SortTh label="Volume" k="volume" current={sortKey} asc={sortAsc} onClick={toggleSort} />
                      <SortTh label="Difficulté" k="difficulty" current={sortKey} asc={sortAsc} onClick={toggleSort} />
                      <SortTh label="CPC (€)" k="cpc" current={sortKey} asc={sortAsc} onClick={toggleSort} />
                      <th className="px-3 py-3 text-center font-medium text-muted">Intention</th>
                      <th className="px-3 py-3 text-center font-medium text-muted">Tendance</th>
                      <SortTh label="Position" k="currentPosition" current={sortKey} asc={sortAsc} onClick={toggleSort} />
                      <th className="px-3 py-3 text-left font-medium text-muted">SERP</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredKeywords.map((kw) => (
                      <KeywordRow key={kw.id} kw={kw} />
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* Clusters */}
          {activeTab === 'clusters' && (
            <div className="space-y-4">
              {result.clusters.map((cluster) => (
                <div key={cluster.topic} className="rounded-lg border border-border bg-surface overflow-hidden">
                  <div className="flex items-center justify-between border-b border-border px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className={cn('rounded px-2 py-0.5 text-xs font-medium', INTENT_CONFIG[cluster.intent].bg, INTENT_CONFIG[cluster.intent].color)}>
                        {INTENT_CONFIG[cluster.intent].label}
                      </span>
                      <h3 className="text-sm font-medium text-foreground">{cluster.topic}</h3>
                      <span className="text-xs text-muted">{cluster.keywords.length} mots-clés</span>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-muted">
                      <span>Vol. moy. <strong className="text-foreground">{fmt(cluster.avgVolume)}</strong></span>
                      <span>Diff. moy. <strong className={diffColor(cluster.avgDifficulty)}>{cluster.avgDifficulty}</strong></span>
                      <span className={cn('rounded-full px-2 py-0.5 font-medium',
                        cluster.opportunity === 'forte' ? 'bg-success/10 text-success'
                        : cluster.opportunity === 'moyenne' ? 'bg-accent/10 text-accent'
                        : 'bg-surface text-muted'
                      )}>
                        Opportunité {cluster.opportunity}
                      </span>
                    </div>
                  </div>
                  <div className="divide-y divide-border">
                    {cluster.keywords.slice(0, 5).map((kw) => (
                      <div key={kw.id} className="flex items-center gap-4 px-4 py-2.5 hover:bg-background/40">
                        <span className="flex-1 text-xs text-foreground">{kw.keyword}</span>
                        <span className="text-xs text-muted">{fmt(kw.volume)}/mois</span>
                        <div className="flex w-16 items-center gap-1.5">
                          <div className="h-1 flex-1 overflow-hidden rounded-full bg-border">
                            <div className={cn('h-full rounded-full', diffBar(kw.difficulty))} style={{ width: `${kw.difficulty}%` }} />
                          </div>
                          <span className={cn('text-xs', diffColor(kw.difficulty))}>{kw.difficulty}</span>
                        </div>
                        <TrendBadge trend={kw.trend} />
                        {kw.currentPosition ? (
                          <span className="w-8 text-center text-xs font-medium text-success">#{kw.currentPosition}</span>
                        ) : (
                          <span className="w-8 text-center text-xs text-muted/40">—</span>
                        )}
                      </div>
                    ))}
                    {cluster.keywords.length > 5 && (
                      <p className="px-4 py-2 text-xs text-muted">+{cluster.keywords.length - 5} autres mots-clés</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Opportunités */}
          {activeTab === 'opportunities' && (
            <div className="space-y-3">
              {opportunities.length === 0 ? (
                <p className="text-sm text-muted">Aucune opportunité évidente sur ces mots-clés.</p>
              ) : (
                <>
                  <p className="text-xs text-muted">Mots-clés avec faible difficulté (≤35) et bon volume (&gt;200/mois) où vous n&apos;êtes pas encore en top 10.</p>
                  <div className="overflow-x-auto rounded-lg border border-border">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="border-b border-border bg-surface">
                          <th className="px-4 py-3 text-left font-medium text-muted">Mot-clé</th>
                          <th className="px-3 py-3 text-right font-medium text-muted">Volume</th>
                          <th className="px-3 py-3 text-center font-medium text-muted">Difficulté</th>
                          <th className="px-3 py-3 text-center font-medium text-muted">CPC</th>
                          <th className="px-3 py-3 text-center font-medium text-muted">Intention</th>
                          <th className="px-3 py-3 text-center font-medium text-muted">Position</th>
                          <th className="px-3 py-3 text-left font-medium text-muted">SERP</th>
                        </tr>
                      </thead>
                      <tbody>
                        {opportunities.map((kw) => <KeywordRow key={kw.id} kw={kw} highlight />)}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          )}
        </>
      )}
    </div>
  )
}

function KeywordRow({ kw, highlight }: { kw: Keyword; highlight?: boolean }) {
  return (
    <tr className={cn('border-b border-border last:border-0 transition-colors hover:bg-surface/50', highlight && 'bg-success/5')}>
      <td className="px-4 py-2.5 font-medium text-foreground">{kw.keyword}</td>
      <td className="px-3 py-2.5 text-right text-muted">{fmt(kw.volume)}</td>
      <td className="px-3 py-2.5">
        <div className="flex items-center gap-1.5 justify-center">
          <div className="h-1.5 w-12 overflow-hidden rounded-full bg-border">
            <div className={cn('h-full rounded-full', diffBar(kw.difficulty))} style={{ width: `${kw.difficulty}%` }} />
          </div>
          <span className={cn('w-6 text-right', diffColor(kw.difficulty))}>{kw.difficulty}</span>
        </div>
      </td>
      <td className="px-3 py-2.5 text-center text-muted">{kw.cpc.toFixed(2)}</td>
      <td className="px-3 py-2.5 text-center">
        <span className={cn('rounded px-1.5 py-0.5 text-xs', INTENT_CONFIG[kw.intent].bg, INTENT_CONFIG[kw.intent].color)}>
          {INTENT_CONFIG[kw.intent].label}
        </span>
      </td>
      <td className="px-3 py-2.5 text-center">
        <TrendBadge trend={kw.trend} />
      </td>
      <td className="px-3 py-2.5 text-center">
        {kw.currentPosition
          ? <span className={cn('font-medium', kw.currentPosition <= 3 ? 'text-success' : kw.currentPosition <= 10 ? 'text-accent' : 'text-muted')}>#{kw.currentPosition}</span>
          : <span className="text-muted/40">—</span>}
      </td>
      <td className="px-3 py-2.5">
        <div className="flex flex-wrap gap-1">
          {kw.serp.map((f) => (
            <span key={f} className="rounded bg-surface px-1 py-0.5 text-muted font-mono" style={{ fontSize: '10px' }}>
              {SERP_LABELS[f] ?? f}
            </span>
          ))}
        </div>
      </td>
    </tr>
  )
}

function SortTh({ label, k, current, asc, onClick }: { label: string; k: SortKey; current: SortKey; asc: boolean; onClick: (k: SortKey) => void }) {
  const active = current === k
  return (
    <th
      className="cursor-pointer px-3 py-3 text-right font-medium text-muted hover:text-foreground select-none"
      onClick={() => onClick(k)}
    >
      {label} {active ? (asc ? '↑' : '↓') : ''}
    </th>
  )
}

function TrendBadge({ trend }: { trend: 'hausse' | 'stable' | 'baisse' }) {
  return (
    <span className={cn('text-sm', trend === 'hausse' ? 'text-success' : trend === 'baisse' ? 'text-error' : 'text-muted')}>
      {trend === 'hausse' ? '↑' : trend === 'baisse' ? '↓' : '→'}
    </span>
  )
}

function StatCard({ label, value, sub, accent }: { label: string; value: string; sub?: string; accent?: boolean }) {
  return (
    <div className={cn('rounded-lg border bg-surface p-4', accent ? 'border-accent/30' : 'border-border')}>
      <p className="text-xs text-muted">{label}</p>
      <p className={cn('mt-1 text-xl font-bold', accent ? 'text-accent' : 'text-foreground')}>{value}</p>
      {sub && <p className="mt-0.5 text-xs text-muted">{sub}</p>}
    </div>
  )
}

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />
    </svg>
  )
}

function SpinnerIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 12a9 9 0 1 1-6.219-8.56" strokeLinecap="round" />
    </svg>
  )
}
