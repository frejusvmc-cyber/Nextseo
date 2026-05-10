'use client'

import { useState } from 'react'
import { useProject } from '@/contexts/project-context'
import { cn } from '@/lib/utils'
import { LLM_CONFIGS } from '@/types/geo'
import type { GeoResult, TrackedLLM, LLMMention, Sentiment } from '@/types/geo'

const DEFAULT_PROMPTS = [
  'Quelle est la meilleure agence SEO en France ?',
  'Quel outil SEO recommandes-tu pour un site e-commerce ?',
  'Comment améliorer sa visibilité sur Google en 2025 ?',
]

const SENTIMENT_CONFIG: Record<Sentiment, { label: string; color: string; bg: string }> = {
  positif: { label: 'Positif',  color: 'text-success',      bg: 'bg-success/10' },
  neutre:  { label: 'Neutre',   color: 'text-muted',        bg: 'bg-surface' },
  negatif: { label: 'Négatif',  color: 'text-error',        bg: 'bg-error/10' },
}

export default function GeoPage() {
  const { activeProject } = useProject()
  const [prompts, setPrompts] = useState<string[]>(DEFAULT_PROMPTS)
  const [newPrompt, setNewPrompt] = useState('')
  const [selectedLLMs, setSelectedLLMs] = useState<TrackedLLM[]>(['chatgpt', 'gemini', 'perplexity', 'mistral'])
  const [status, setStatus] = useState<'idle' | 'running' | 'done'>('idle')
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState<GeoResult | null>(null)
  const [activeTab, setActiveTab] = useState<'overview' | 'byLLM' | 'matrix'>('overview')

  const addPrompt = () => {
    const t = newPrompt.trim()
    if (t && !prompts.includes(t)) {
      setPrompts((p) => [...p, t])
      setNewPrompt('')
    }
  }

  const removePrompt = (i: number) => setPrompts((p) => p.filter((_, idx) => idx !== i))

  const toggleLLM = (llm: TrackedLLM) => {
    setSelectedLLMs((prev) =>
      prev.includes(llm) ? prev.filter((l) => l !== llm) : [...prev, llm]
    )
  }

  const startTracking = async () => {
    if (!activeProject || !prompts.length || !selectedLLMs.length) return
    setStatus('running')
    setProgress(0)

    const total = prompts.length * selectedLLMs.length
    const interval = setInterval(() => {
      setProgress((p) => Math.min(p + (100 / total) * 0.8, 88))
    }, 200)

    try {
      const res = await fetch('/api/geo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: activeProject.id,
          siteUrl: activeProject.siteUrl,
          prompts,
          llms: selectedLLMs,
        }),
      })
      const data: GeoResult = await res.json()
      clearInterval(interval)
      setProgress(100)
      setTimeout(() => {
        setResult(data)
        setStatus('done')
        setActiveTab('overview')
      }, 400)
    } catch {
      clearInterval(interval)
      setStatus('idle')
    }
  }

  if (!activeProject) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
        <div className="rounded-full border border-border bg-surface p-5">
          <BrainIcon className="h-8 w-8 text-muted" />
        </div>
        <div>
          <h2 className="text-lg font-medium text-foreground">Aucun projet</h2>
          <p className="mt-1 text-sm text-muted">Sélectionnez un projet pour analyser votre visibilité IA.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-medium text-foreground">Visibilité IA</h1>
          <p className="mt-0.5 text-sm text-muted">
            {activeProject.name} · Tracez votre présence dans les moteurs IA
          </p>
        </div>
        {status !== 'running' && (
          <button
            onClick={startTracking}
            disabled={!prompts.length || !selectedLLMs.length}
            className="flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-background transition-colors hover:bg-accent-hover disabled:opacity-40"
          >
            <BrainIcon className="h-4 w-4" />
            {result ? 'Relancer le tracking' : 'Analyser ma visibilité IA'}
          </button>
        )}
      </div>

      {/* Configuration */}
      {status !== 'running' && !result && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Prompts */}
          <div className="rounded-lg border border-border bg-surface p-5">
            <h2 className="mb-3 text-sm font-medium text-foreground">
              Prompts à surveiller
              <span className="ml-2 text-xs text-muted">({prompts.length})</span>
            </h2>
            <div className="space-y-2">
              {prompts.map((p, i) => (
                <div key={i} className="flex items-start gap-2 rounded-lg bg-background px-3 py-2">
                  <span className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                  <p className="flex-1 text-xs text-foreground">{p}</p>
                  <button onClick={() => removePrompt(i)} className="text-muted hover:text-error">
                    <XIcon className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <div className="mt-3 flex gap-2">
              <input
                value={newPrompt}
                onChange={(e) => setNewPrompt(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addPrompt()}
                placeholder="Ajouter un prompt…"
                className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted/50 focus:border-accent focus:outline-none"
              />
              <button
                onClick={addPrompt}
                disabled={!newPrompt.trim()}
                className="rounded-lg border border-border px-3 py-2 text-xs text-muted transition-colors hover:border-accent hover:text-foreground disabled:opacity-40"
              >
                Ajouter
              </button>
            </div>
          </div>

          {/* LLMs */}
          <div className="rounded-lg border border-border bg-surface p-5">
            <h2 className="mb-3 text-sm font-medium text-foreground">
              Moteurs IA à analyser
              <span className="ml-2 text-xs text-muted">({selectedLLMs.length} sélectionnés)</span>
            </h2>
            <div className="grid grid-cols-2 gap-2">
              {LLM_CONFIGS.map((llm) => {
                const active = selectedLLMs.includes(llm.id)
                return (
                  <button
                    key={llm.id}
                    onClick={() => toggleLLM(llm.id)}
                    className={cn(
                      'flex items-center gap-2 rounded-lg border px-3 py-2.5 text-left transition-colors',
                      active
                        ? 'border-accent/40 bg-accent/10'
                        : 'border-border bg-background hover:border-border/80'
                    )}
                  >
                    <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: llm.color }} />
                    <div className="min-w-0">
                      <p className={cn('text-xs font-medium', active ? 'text-foreground' : 'text-muted')}>{llm.label}</p>
                      <p className="text-xs text-muted/70">{llm.region}</p>
                    </div>
                    {active && <CheckIcon className="ml-auto h-3.5 w-3.5 text-accent shrink-0" />}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* Reconfiguration rapide si résultats affichés */}
      {result && status === 'done' && (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-surface px-4 py-3">
          <span className="text-xs text-muted">{result.prompts.length} prompts · {result.llms.length} LLMs ·</span>
          {result.llms.map((llm) => {
            const cfg = LLM_CONFIGS.find((l) => l.id === llm)!
            return (
              <span key={llm} className="flex items-center gap-1 text-xs text-muted">
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: cfg.color }} />
                {cfg.label}
              </span>
            )
          })}
          <button
            onClick={() => { setResult(null); setStatus('idle') }}
            className="ml-auto text-xs text-muted hover:text-foreground transition-colors"
          >
            Modifier la configuration
          </button>
        </div>
      )}

      {/* En cours */}
      {status === 'running' && (
        <div className="rounded-lg border border-border bg-surface p-10">
          <div className="mx-auto max-w-sm text-center">
            <BrainIcon className="mx-auto h-8 w-8 animate-pulse text-accent" />
            <p className="mt-4 text-sm font-medium text-foreground">Analyse en cours…</p>
            <p className="mt-1 text-xs text-muted">
              Interrogation de {selectedLLMs.length} moteurs IA sur {prompts.length} prompts
            </p>
            <div className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-border">
              <div
                className="h-full rounded-full bg-accent transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-muted">{Math.round(progress)}% · {prompts.length * selectedLLMs.length} vérifications</p>
          </div>
        </div>
      )}

      {/* Résultats */}
      {status === 'done' && result && (
        <>
          {/* Score global */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="sm:col-span-2 lg:col-span-1 rounded-lg border border-border bg-surface p-5 flex flex-col items-center justify-center gap-2">
              <ScoreGauge score={result.score.global} />
              <p className="text-xs text-muted text-center">AI Visibility Score</p>
            </div>
            <ScoreCard label="Présence" value={result.score.presence} unit="%" hint="% de prompts où vous êtes mentionné" />
            <ScoreCard label="Pertinence" value={result.score.pertinence} hint="Qualité et richesse des mentions" />
            <ScoreCard label="Profondeur" value={result.score.profondeur} unit="%" hint="% de mentions avec URL citée" />
            <div className="rounded-lg border border-border bg-surface p-4 flex flex-col justify-between">
              <p className="text-xs text-muted">Sentiment global</p>
              <div className={cn('mt-2 inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium', SENTIMENT_CONFIG[result.score.sentiment].bg, SENTIMENT_CONFIG[result.score.sentiment].color)}>
                <SentimentIcon sentiment={result.score.sentiment} />
                {SENTIMENT_CONFIG[result.score.sentiment].label}
              </div>
              <p className="mt-2 text-xs text-muted/70">
                {result.mentions.filter((m) => m.mentioned).length}/{result.mentions.length} mentions
              </p>
            </div>
          </div>

          {/* Onglets */}
          <div className="flex gap-1 border-b border-border">
            {(['overview', 'byLLM', 'matrix'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={cn(
                  'px-4 py-2.5 text-sm transition-colors',
                  activeTab === tab
                    ? 'border-b-2 border-accent text-accent'
                    : 'text-muted hover:text-foreground'
                )}
              >
                {{ overview: 'Vue d\'ensemble', byLLM: 'Par moteur IA', matrix: 'Matrice' }[tab]}
              </button>
            ))}
          </div>

          {/* Vue d'ensemble */}
          {activeTab === 'overview' && (
            <div className="space-y-3">
              <p className="text-xs text-muted">
                {result.mentions.filter((m) => m.mentioned).length} mention(s) sur {result.mentions.length} vérifications · {result.mentions.filter((m) => m.asRecommendation).length} recommandation(s) directe(s)
              </p>
              {result.mentions
                .filter((m) => m.mentioned)
                .sort((a, b) => b.score - a.score)
                .map((m, i) => <MentionCard key={i} mention={m} />)}
              {result.mentions.filter((m) => m.mentioned).length === 0 && (
                <div className="rounded-lg border border-dashed border-border bg-surface/50 p-8 text-center">
                  <p className="text-sm font-medium text-foreground">Aucune mention détectée</p>
                  <p className="mt-1 text-xs text-muted">Votre site n&apos;apparaît pas encore dans les réponses des moteurs IA sur ces prompts.</p>
                </div>
              )}
            </div>
          )}

          {/* Par moteur IA */}
          {activeTab === 'byLLM' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {result.llms.map((llm) => {
                const cfg = LLM_CONFIGS.find((l) => l.id === llm)!
                const llmMentions = result.mentions.filter((m) => m.llm === llm)
                const mentioned = llmMentions.filter((m) => m.mentioned)
                const score = result.score.byLLM[llm]
                return (
                  <div key={llm} className="rounded-lg border border-border bg-surface p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: cfg.color }} />
                      <span className="text-sm font-medium text-foreground">{cfg.label}</span>
                      <span className={cn('ml-auto text-sm font-bold', scoreColor(score))}>{score}</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-border mb-3">
                      <div className={cn('h-full rounded-full', scoreBarColor(score))} style={{ width: `${score}%` }} />
                    </div>
                    <p className="text-xs text-muted mb-2">
                      {mentioned.length}/{llmMentions.length} prompts mentionnés
                    </p>
                    <div className="space-y-1.5">
                      {llmMentions.map((m, i) => (
                        <div key={i} className="flex items-start gap-1.5">
                          <span className={cn('mt-1 h-1.5 w-1.5 shrink-0 rounded-full', m.mentioned ? 'bg-success' : 'bg-border')} />
                          <p className="text-xs text-muted line-clamp-1">{m.prompt}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {/* Matrice prompts × LLMs */}
          {activeTab === 'matrix' && (
            <div className="overflow-x-auto rounded-lg border border-border">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-border bg-surface">
                    <th className="px-4 py-3 text-left text-muted font-medium min-w-[200px]">Prompt</th>
                    {result.llms.map((llm) => {
                      const cfg = LLM_CONFIGS.find((l) => l.id === llm)!
                      return (
                        <th key={llm} className="px-3 py-3 text-center font-medium">
                          <div className="flex flex-col items-center gap-1">
                            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: cfg.color }} />
                            <span className="text-muted">{cfg.label}</span>
                          </div>
                        </th>
                      )
                    })}
                  </tr>
                </thead>
                <tbody>
                  {result.prompts.map((prompt, pi) => (
                    <tr key={pi} className="border-b border-border last:border-0 hover:bg-surface/50">
                      <td className="px-4 py-3 text-foreground">{prompt}</td>
                      {result.llms.map((llm) => {
                        const m = result.mentions.find((x) => x.llm === llm && x.prompt === prompt)
                        if (!m) return <td key={llm} className="px-3 py-3 text-center text-muted">—</td>
                        return (
                          <td key={llm} className="px-3 py-3 text-center">
                            <div className="flex flex-col items-center gap-1">
                              {m.mentioned ? (
                                <>
                                  <span className={cn('rounded-full px-2 py-0.5 text-xs font-medium', SENTIMENT_CONFIG[m.sentiment].bg, SENTIMENT_CONFIG[m.sentiment].color)}>
                                    {m.sentiment === 'positif' ? '✓' : m.sentiment === 'negatif' ? '△' : '○'}
                                  </span>
                                  {m.asRecommendation && <span className="text-xs text-accent">★</span>}
                                </>
                              ) : (
                                <span className="text-muted/40">✕</span>
                              )}
                            </div>
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="flex flex-wrap gap-4 bg-surface/50 px-4 py-3 text-xs text-muted border-t border-border">
                <span><span className="text-success">✓</span> Mentionné positivement</span>
                <span><span className="text-muted">○</span> Mentionné (neutre)</span>
                <span><span className="text-error">△</span> Mentionné (négatif)</span>
                <span><span className="text-muted/40">✕</span> Non mentionné</span>
                <span><span className="text-accent">★</span> Recommandé directement</span>
              </div>
            </div>
          )}
        </>
      )}

      {/* État initial */}
      {status === 'idle' && !result && (
        <div className="rounded-lg border border-dashed border-border bg-surface/50 p-10 text-center">
          <BrainIcon className="mx-auto h-10 w-10 text-muted/40" />
          <p className="mt-4 text-sm font-medium text-foreground">Prêt à analyser votre visibilité IA</p>
          <p className="mt-1 text-xs text-muted">
            Configurez vos prompts et sélectionnez les moteurs IA, puis lancez l&apos;analyse.
          </p>
        </div>
      )}
    </div>
  )
}

function MentionCard({ mention }: { mention: LLMMention }) {
  const [open, setOpen] = useState(false)
  const cfg = LLM_CONFIGS.find((l) => l.id === mention.llm)!
  const sentCfg = SENTIMENT_CONFIG[mention.sentiment]

  return (
    <div className="rounded-lg border border-border bg-surface overflow-hidden">
      <button
        className="flex w-full items-start gap-3 p-4 text-left hover:bg-background/40 transition-colors"
        onClick={() => setOpen((v) => !v)}
      >
        <span className="mt-0.5 h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: cfg.color }} />
        <div className="flex-1 min-w-0">
          <p className="text-xs text-muted">{cfg.label}</p>
          <p className="mt-0.5 text-sm text-foreground line-clamp-1">{mention.prompt}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {mention.asRecommendation && (
            <span className="rounded-full bg-accent/10 px-2 py-0.5 text-xs font-medium text-accent">★ Recommandé</span>
          )}
          <span className={cn('rounded-full px-2 py-0.5 text-xs font-medium', sentCfg.bg, sentCfg.color)}>
            {sentCfg.label}
          </span>
          <span className={cn('text-sm font-bold', scoreColor(mention.score))}>{mention.score}</span>
          <ChevronIcon className={cn('h-4 w-4 text-muted transition-transform', open && 'rotate-180')} />
        </div>
      </button>
      {open && (
        <div className="border-t border-border bg-background/40 px-4 py-3 space-y-2">
          <p className="text-xs text-muted font-medium">Extrait de réponse</p>
          <p className="text-sm text-foreground italic">&ldquo;{mention.excerpt}&rdquo;</p>
          {mention.urlCited && (
            <p className="text-xs text-muted">URL citée : <span className="text-accent font-mono">{mention.urlCited}</span></p>
          )}
        </div>
      )}
    </div>
  )
}

function ScoreCard({ label, value, unit = '', hint }: { label: string; value: number; unit?: string; hint: string }) {
  return (
    <div className="rounded-lg border border-border bg-surface p-4">
      <p className="text-xs text-muted">{label}</p>
      <p className={cn('mt-1 text-2xl font-bold', scoreColor(value))}>
        {value}<span className="text-sm font-normal text-muted">{unit}</span>
      </p>
      <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-border">
        <div className={cn('h-full rounded-full', scoreBarColor(value))} style={{ width: `${value}%` }} />
      </div>
      <p className="mt-1.5 text-xs text-muted/70">{hint}</p>
    </div>
  )
}

function ScoreGauge({ score }: { score: number }) {
  const r = 40
  const circ = 2 * Math.PI * r
  return (
    <div className="relative flex h-24 w-24 items-center justify-center">
      <svg className="absolute -rotate-[135deg]" viewBox="0 0 100 100" width="96" height="96">
        <circle cx="50" cy="50" r={r} fill="none" stroke="#2A2A2A" strokeWidth="8" strokeDasharray={`${circ * 0.75} ${circ * 0.25}`} strokeLinecap="round" />
        <circle cx="50" cy="50" r={r} fill="none"
          stroke={score >= 60 ? '#22C55E' : score >= 35 ? '#F5C518' : '#EF4444'}
          strokeWidth="8"
          strokeDasharray={`${circ * 0.75 * (score / 100)} ${circ - circ * 0.75 * (score / 100)}`}
          strokeLinecap="round"
        />
      </svg>
      <span className={cn('text-2xl font-bold', scoreColor(score))}>{score}</span>
    </div>
  )
}

function SentimentIcon({ sentiment }: { sentiment: Sentiment }) {
  if (sentiment === 'positif') return <span>↑</span>
  if (sentiment === 'negatif') return <span>↓</span>
  return <span>→</span>
}

function scoreColor(n: number) {
  return n >= 60 ? 'text-success' : n >= 35 ? 'text-accent' : 'text-error'
}
function scoreBarColor(n: number) {
  return n >= 60 ? 'bg-success' : n >= 35 ? 'bg-accent' : 'bg-error'
}

function BrainIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z" />
      <path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z" />
      <path d="M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4" />
      <path d="M17.599 6.5a3 3 0 0 0 .399-1.375" />
      <path d="M6.003 5.125A3 3 0 0 0 6.401 6.5" />
      <path d="M3.477 10.896a4 4 0 0 1 .585-.396" />
      <path d="M19.938 10.5a4 4 0 0 1 .585.396" />
      <path d="M6 18a4 4 0 0 1-1.967-.516" />
      <path d="M19.967 17.484A4 4 0 0 1 18 18" />
    </svg>
  )
}

function XIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  )
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 6 9 17l-5-5" />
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
