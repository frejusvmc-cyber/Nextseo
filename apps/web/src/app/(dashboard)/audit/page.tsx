'use client'

import { useState } from 'react'
import { useProject } from '@/contexts/project-context'
import { cn } from '@/lib/utils'
import type { AuditResult, AuditIssue } from '@/types/audit'

type AuditStatus = 'idle' | 'running' | 'done'

const PRIORITY_CONFIG = {
  critical: { label: 'Critique', color: 'text-error', bg: 'bg-error/10' },
  high: { label: 'Haute', color: 'text-orange-400', bg: 'bg-orange-400/10' },
  medium: { label: 'Moyenne', color: 'text-accent', bg: 'bg-accent/10' },
  low: { label: 'Faible', color: 'text-muted', bg: 'bg-surface' },
}

const CATEGORY_LABELS: Record<string, string> = {
  technique: 'Technique',
  contenu: 'Contenu',
  performance: 'Performance',
  maillage: 'Maillage',
  geo: 'GEO / IA',
}

export default function AuditPage() {
  const { activeProject } = useProject()
  const [status, setStatus] = useState<AuditStatus>('idle')
  const [result, setResult] = useState<AuditResult | null>(null)
  const [progress, setProgress] = useState(0)
  const [activeCategory, setActiveCategory] = useState<string | null>(null)

  const startAudit = async () => {
    if (!activeProject) return
    setStatus('running')
    setProgress(0)

    // Animation de progression simulée
    const interval = setInterval(() => {
      setProgress((p) => Math.min(p + Math.random() * 18, 90))
    }, 250)

    try {
      const res = await fetch('/api/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId: activeProject.id, siteUrl: activeProject.siteUrl }),
      })
      const data: AuditResult = await res.json()
      clearInterval(interval)
      setProgress(100)
      setTimeout(() => {
        setResult(data)
        setStatus('done')
      }, 400)
    } catch {
      clearInterval(interval)
      setStatus('idle')
    }
  }

  const filteredIssues = result
    ? activeCategory
      ? result.issues.filter((i) => i.category === activeCategory)
      : result.issues
    : []

  if (!activeProject) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
        <div className="rounded-full border border-border bg-surface p-5">
          <ClipboardIcon className="h-8 w-8 text-muted" />
        </div>
        <div>
          <h2 className="text-lg font-medium text-foreground">Aucun projet</h2>
          <p className="mt-1 text-sm text-muted">Sélectionnez un projet pour lancer un audit.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-medium text-foreground">Audit SEO</h1>
          <p className="mt-0.5 text-sm text-muted">{activeProject.name} · {new URL(activeProject.siteUrl).hostname}</p>
        </div>
        {status !== 'running' && (
          <button
            onClick={startAudit}
            className="flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-background transition-colors hover:bg-accent-hover"
          >
            <ScanIcon className="h-4 w-4" />
            {result ? 'Relancer l\'audit' : 'Lancer l\'audit'}
          </button>
        )}
      </div>

      {/* État : en cours */}
      {status === 'running' && (
        <div className="rounded-lg border border-border bg-surface p-8">
          <div className="mx-auto max-w-sm text-center">
            <div className="mb-4 flex justify-center">
              <SpinnerIcon className="h-8 w-8 animate-spin text-accent" />
            </div>
            <p className="text-sm font-medium text-foreground">Analyse en cours…</p>
            <p className="mt-1 text-xs text-muted">Crawl des pages · Vérification technique · Analyse GEO</p>
            <div className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-border">
              <div
                className="h-full rounded-full bg-accent transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-muted">{Math.round(progress)}%</p>
          </div>
        </div>
      )}

      {/* État : résultats */}
      {status === 'done' && result && (
        <>
          {/* Score global */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
            <div className="sm:col-span-2 lg:col-span-2 rounded-lg border border-border bg-surface p-5 flex flex-col items-center justify-center">
              <ScoreGauge score={result.score} />
              <p className="mt-2 text-sm text-muted">Score global</p>
              <p className="mt-0.5 text-xs text-muted">{result.pagesCount} pages analysées</p>
            </div>
            {Object.entries(result.breakdown).map(([key, val]) => (
              <div key={key} className="rounded-lg border border-border bg-surface p-4">
                <p className="text-xs text-muted">{CATEGORY_LABELS[key]}</p>
                <p className={cn('mt-1 text-xl font-medium', scoreColor(val))}>{val}<span className="text-sm text-muted">/100</span></p>
                <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-border">
                  <div className={cn('h-full rounded-full', scoreBarColor(val))} style={{ width: `${val}%` }} />
                </div>
              </div>
            ))}
          </div>

          {/* Filtres catégories */}
          <div className="flex flex-wrap gap-2">
            <FilterChip
              label="Toutes"
              count={result.issues.length}
              active={activeCategory === null}
              onClick={() => setActiveCategory(null)}
            />
            {Object.keys(CATEGORY_LABELS).map((cat) => {
              const count = result.issues.filter((i) => i.category === cat).length
              if (count === 0) return null
              return (
                <FilterChip
                  key={cat}
                  label={CATEGORY_LABELS[cat]}
                  count={count}
                  active={activeCategory === cat}
                  onClick={() => setActiveCategory(cat === activeCategory ? null : cat)}
                />
              )
            })}
          </div>

          {/* Liste des issues */}
          <div className="space-y-3">
            {filteredIssues.sort((a, b) => priorityOrder(a.priority) - priorityOrder(b.priority)).map((issue) => (
              <IssueCard key={issue.id} issue={issue} />
            ))}
            {filteredIssues.length === 0 && (
              <p className="text-sm text-muted">Aucun problème dans cette catégorie.</p>
            )}
          </div>
        </>
      )}

      {/* État initial */}
      {status === 'idle' && !result && (
        <div className="rounded-lg border border-dashed border-border bg-surface/50 p-12 text-center">
          <ClipboardIcon className="mx-auto h-10 w-10 text-muted/50" />
          <p className="mt-4 text-sm font-medium text-foreground">Prêt à auditer</p>
          <p className="mt-1 text-xs text-muted">
            L&apos;audit analyse vos pages sur 5 dimensions : Technique, Contenu, Performance, Maillage et GEO.
          </p>
          <button
            onClick={startAudit}
            className="mt-5 rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-background transition-colors hover:bg-accent-hover"
          >
            Lancer l&apos;audit
          </button>
        </div>
      )}
    </div>
  )
}

function IssueCard({ issue }: { issue: AuditIssue }) {
  const [open, setOpen] = useState(false)
  const cfg = PRIORITY_CONFIG[issue.priority]
  return (
    <div className="rounded-lg border border-border bg-surface overflow-hidden">
      <button
        className="flex w-full items-start gap-4 p-4 text-left transition-colors hover:bg-background/40"
        onClick={() => setOpen((v) => !v)}
      >
        <span className={cn('mt-0.5 shrink-0 rounded px-1.5 py-0.5 text-xs font-medium', cfg.color, cfg.bg)}>
          {cfg.label}
        </span>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-foreground">{issue.title}</p>
          <p className="mt-0.5 text-xs text-muted">{issue.description}</p>
        </div>
        <span className="shrink-0 rounded bg-background px-2 py-0.5 text-xs text-muted">
          {CATEGORY_LABELS[issue.category]}
        </span>
        <ChevronIcon className={cn('mt-0.5 h-4 w-4 shrink-0 text-muted transition-transform', open && 'rotate-180')} />
      </button>
      {open && (
        <div className="border-t border-border bg-background/40 px-4 py-4 space-y-3">
          <div>
            <p className="text-xs font-medium text-muted mb-1">Pages concernées</p>
            <div className="flex flex-wrap gap-1">
              {issue.pages.map((p) => (
                <code key={p} className="rounded bg-surface px-2 py-0.5 text-xs font-mono text-accent">{p}</code>
              ))}
            </div>
          </div>
          <div>
            <p className="text-xs font-medium text-muted mb-1">Recommandation</p>
            <p className="text-sm text-foreground">{issue.recommendation}</p>
          </div>
        </div>
      )}
    </div>
  )
}

function FilterChip({ label, count, active, onClick }: { label: string; count: number; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex items-center gap-1.5 rounded-full px-3 py-1 text-xs transition-colors',
        active
          ? 'bg-accent text-background'
          : 'border border-border bg-surface text-muted hover:text-foreground'
      )}
    >
      {label}
      <span className={cn('rounded-full px-1.5 py-0.5 text-xs', active ? 'bg-background/20' : 'bg-border')}>
        {count}
      </span>
    </button>
  )
}

function ScoreGauge({ score }: { score: number }) {
  const r = 40
  const circ = 2 * Math.PI * r
  const offset = circ - (score / 100) * circ * 0.75
  return (
    <div className="relative flex h-28 w-28 items-center justify-center">
      <svg className="absolute -rotate-[135deg]" viewBox="0 0 100 100" width="112" height="112">
        <circle cx="50" cy="50" r={r} fill="none" stroke="#2A2A2A" strokeWidth="8" strokeDasharray={`${circ * 0.75} ${circ * 0.25}`} strokeLinecap="round" />
        <circle
          cx="50" cy="50" r={r} fill="none"
          stroke={score >= 70 ? '#22C55E' : score >= 45 ? '#F5C518' : '#EF4444'}
          strokeWidth="8"
          strokeDasharray={`${circ * 0.75 * (score / 100)} ${circ - circ * 0.75 * (score / 100)}`}
          strokeLinecap="round"
        />
      </svg>
      <span className={cn('text-3xl font-bold', scoreColor(score))}>{score}</span>
    </div>
  )
}

function scoreColor(n: number) {
  return n >= 70 ? 'text-success' : n >= 45 ? 'text-accent' : 'text-error'
}

function scoreBarColor(n: number) {
  return n >= 70 ? 'bg-success' : n >= 45 ? 'bg-accent' : 'bg-error'
}

function priorityOrder(p: AuditIssue['priority']) {
  return { critical: 0, high: 1, medium: 2, low: 3 }[p]
}

function ClipboardIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
      <rect x="8" y="2" width="8" height="4" rx="1" />
    </svg>
  )
}

function ScanIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2" />
      <line x1="7" y1="12" x2="17" y2="12" />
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

function ChevronIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}
