'use client'

import { useState, useRef } from 'react'
import { useProject } from '@/contexts/project-context'
import type { BriefInput, ContentAngle, ContentLength, ContentScore } from '@/types/content'
import type { Intent } from '@/types/keywords'
import { CONTENT_LENGTH_CONFIG, CONTENT_ANGLE_LABELS } from '@/types/content'

type Tab = 'brief' | 'analyze'

const INTENT_OPTIONS: { value: Intent; label: string }[] = [
  { value: 'informationnel', label: 'Informationnel' },
  { value: 'commercial', label: 'Commercial' },
  { value: 'transactionnel', label: 'Transactionnel' },
  { value: 'navigationnel', label: 'Navigationnel' },
]

const SCORE_COLOR = (n: number) =>
  n >= 70 ? '#22c55e' : n >= 45 ? '#F5C518' : '#ef4444'

function ScoreRing({ value }: { value: number }) {
  const r = 36
  const circ = 2 * Math.PI * r
  const dash = (value / 100) * circ
  return (
    <svg width="96" height="96" viewBox="0 0 96 96">
      <circle cx="48" cy="48" r={r} fill="none" stroke="#1a1a1a" strokeWidth="8" />
      <circle
        cx="48" cy="48" r={r} fill="none"
        stroke={SCORE_COLOR(value)} strokeWidth="8"
        strokeDasharray={`${dash} ${circ}`}
        strokeLinecap="round"
        transform="rotate(-90 48 48)"
      />
      <text x="48" y="53" textAnchor="middle" fill="#FAFAFA" fontSize="18" fontWeight="600">
        {value}
      </text>
    </svg>
  )
}

function MetricRow({ label, value, good }: { label: string; value: string; good: boolean }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-white/5">
      <span className="text-sm text-muted">{label}</span>
      <span className={`text-sm font-medium ${good ? 'text-green-400' : 'text-red-400'}`}>{value}</span>
    </div>
  )
}

export default function ContentPage() {
  const { activeProject } = useProject()
  const [tab, setTab] = useState<Tab>('brief')

  const [keyword, setKeyword] = useState('')
  const [secKwInput, setSecKwInput] = useState('')
  const [secondaryKeywords, setSecondaryKeywords] = useState<string[]>([])
  const [intent, setIntent] = useState<Intent>('informationnel')
  const [length, setLength] = useState<ContentLength>('moyen')
  const [angle, setAngle] = useState<ContentAngle>('guide-complet')
  const [audience, setAudience] = useState('')
  const [briefContent, setBriefContent] = useState('')
  const [briefLoading, setBriefLoading] = useState(false)
  const [briefError, setBriefError] = useState('')
  const abortRef = useRef<AbortController | null>(null)

  const [analyzeText, setAnalyzeText] = useState('')
  const [analyzeKw, setAnalyzeKw] = useState('')
  const [score, setScore] = useState<ContentScore | null>(null)
  const [analyzeLoading, setAnalyzeLoading] = useState(false)

  function addSecKw() {
    const kw = secKwInput.trim()
    if (kw && !secondaryKeywords.includes(kw)) setSecondaryKeywords((p) => [...p, kw])
    setSecKwInput('')
  }

  async function generateBrief() {
    if (!keyword.trim()) return
    setBriefLoading(true)
    setBriefContent('')
    setBriefError('')
    abortRef.current?.abort()
    abortRef.current = new AbortController()

    const input: BriefInput = { keyword, secondaryKeywords, intent, length, angle, audience, competitors: [] }

    try {
      const res = await fetch('/api/content/brief', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          input,
          projectContext: activeProject
            ? { name: activeProject.name, siteUrl: activeProject.siteUrl }
            : undefined,
        }),
        signal: abortRef.current.signal,
      })

      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        setBriefError((err as { error?: string }).error ?? `Erreur ${res.status}`)
        return
      }

      const reader = res.body!.getReader()
      const decoder = new TextDecoder()
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        setBriefContent((prev) => prev + decoder.decode(value, { stream: true }))
      }
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setBriefError('Ollama inaccessible. Vérifiez que le service est démarré.')
    } finally {
      setBriefLoading(false)
    }
  }

  async function analyzeContent() {
    if (!analyzeText.trim()) return
    setAnalyzeLoading(true)
    setScore(null)
    try {
      const res = await fetch('/api/content/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: analyzeText, keyword: analyzeKw }),
      })
      const data: ContentScore = await res.json()
      setScore(data)
    } finally {
      setAnalyzeLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-medium text-foreground">Contenu</h1>
        <p className="text-sm text-muted mt-1">Briefs SEO via IA locale et analyse de contenu existant</p>
      </div>

      <div className="flex gap-1 bg-white/5 p-1 rounded-lg w-fit">
        {([['brief', 'Générer un brief'], ['analyze', 'Analyser un contenu']] as [Tab, string][]).map(([id, label]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              tab === id ? 'bg-accent text-black' : 'text-muted hover:text-foreground'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'brief' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white/5 border border-white/10 rounded-xl p-6 space-y-5">
            <h2 className="text-base font-medium text-foreground">Paramètres du brief</h2>

            <div className="space-y-1">
              <label className="text-xs text-muted uppercase tracking-wide">Mot-clé principal *</label>
              <input
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && generateBrief()}
                placeholder="ex : outils SEO gratuits"
                className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted focus:outline-none focus:border-accent"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-muted uppercase tracking-wide">Mots-clés secondaires</label>
              <div className="flex gap-2">
                <input
                  value={secKwInput}
                  onChange={(e) => setSecKwInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addSecKw()}
                  placeholder="Ajouter et appuyer Entrée"
                  className="flex-1 bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted focus:outline-none focus:border-accent"
                />
                <button onClick={addSecKw} className="px-3 py-2 bg-white/10 hover:bg-white/15 rounded-lg text-sm text-foreground transition-colors">+</button>
              </div>
              {secondaryKeywords.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {secondaryKeywords.map((kw) => (
                    <span key={kw} className="flex items-center gap-1 bg-accent/20 text-accent text-xs px-2 py-1 rounded-full">
                      {kw}
                      <button onClick={() => setSecondaryKeywords((p) => p.filter((k) => k !== kw))} className="hover:text-white ml-0.5">×</button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs text-muted uppercase tracking-wide">Intention</label>
                <select
                  value={intent}
                  onChange={(e) => setIntent(e.target.value as Intent)}
                  className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:border-accent"
                >
                  {INTENT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs text-muted uppercase tracking-wide">Longueur</label>
                <select
                  value={length}
                  onChange={(e) => setLength(e.target.value as ContentLength)}
                  className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:border-accent"
                >
                  {(Object.entries(CONTENT_LENGTH_CONFIG) as [ContentLength, { label: string; words: string }][]).map(([k, v]) => (
                    <option key={k} value={k}>{v.label} — {v.words}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-muted uppercase tracking-wide">Format / Angle</label>
              <select
                value={angle}
                onChange={(e) => setAngle(e.target.value as ContentAngle)}
                className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:border-accent"
              >
                {(Object.entries(CONTENT_ANGLE_LABELS) as [ContentAngle, string][]).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-muted uppercase tracking-wide">Audience cible</label>
              <input
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                placeholder="ex : PME françaises, débutants en SEO…"
                className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted focus:outline-none focus:border-accent"
              />
            </div>

            <button
              onClick={generateBrief}
              disabled={briefLoading || !keyword.trim()}
              className="w-full py-2.5 bg-accent text-black text-sm font-medium rounded-lg hover:bg-accent/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {briefLoading ? 'Génération en cours…' : 'Générer le brief'}
            </button>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-xl p-6 flex flex-col min-h-[520px]">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-medium text-foreground">Brief généré</h2>
              {briefContent && (
                <button
                  onClick={() => navigator.clipboard.writeText(briefContent)}
                  className="text-xs text-muted hover:text-foreground transition-colors border border-white/10 px-2 py-1 rounded"
                >
                  Copier
                </button>
              )}
            </div>

            {briefError && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 text-sm text-red-400 mb-4">
                {briefError}
              </div>
            )}

            {!briefContent && !briefLoading && !briefError && (
              <div className="flex-1 flex items-center justify-center text-muted text-sm text-center px-8">
                Remplissez le formulaire et cliquez sur "Générer le brief".<br />
                <span className="text-xs mt-1 block opacity-70">Requiert Ollama en local.</span>
              </div>
            )}

            {(briefContent || briefLoading) && (
              <div className="flex-1 overflow-auto">
                <pre className="text-sm text-foreground/90 whitespace-pre-wrap leading-relaxed font-mono">
                  {briefContent}
                  {briefLoading && <span className="animate-pulse text-accent">▊</span>}
                </pre>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'analyze' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs text-muted uppercase tracking-wide">Mot-clé cible</label>
              <input
                value={analyzeKw}
                onChange={(e) => setAnalyzeKw(e.target.value)}
                placeholder="ex : stratégie SEO"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted focus:outline-none focus:border-accent"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-muted uppercase tracking-wide">Contenu à analyser (Markdown accepté)</label>
              <textarea
                value={analyzeText}
                onChange={(e) => setAnalyzeText(e.target.value)}
                rows={18}
                placeholder="Collez votre article ou contenu ici…"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted focus:outline-none focus:border-accent font-mono resize-none"
              />
            </div>
            <button
              onClick={analyzeContent}
              disabled={analyzeLoading || !analyzeText.trim()}
              className="w-full py-2.5 bg-accent text-black text-sm font-medium rounded-lg hover:bg-accent/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {analyzeLoading ? 'Analyse en cours…' : 'Analyser le contenu'}
            </button>
          </div>

          {score ? (
            <div className="space-y-4">
              <div className="bg-white/5 border border-white/10 rounded-xl p-6 flex items-center gap-6">
                <ScoreRing value={score.overall} />
                <div>
                  <p className="text-lg font-semibold text-foreground">Score SEO global</p>
                  <p className="text-sm text-muted mt-1">
                    {score.overall >= 70 ? 'Bon contenu — continuer sur cette lancée' : score.overall >= 45 ? 'Contenu à optimiser' : 'Contenu insuffisant'}
                  </p>
                </div>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-xl p-5">
                <h3 className="text-sm font-medium text-foreground mb-3">Métriques</h3>
                <MetricRow label="Nombre de mots" value={`${score.wordCount}`} good={score.wordCount >= 600} />
                <MetricRow label="Nombre de phrases" value={`${score.sentenceCount}`} good={score.sentenceCount >= 10} />
                <MetricRow label="Longueur moy. phrase" value={`${score.avgSentenceLength} mots`} good={score.avgSentenceLength <= 20} />
                <MetricRow label="Densité mot-clé" value={`${score.keywordDensity}%`} good={score.keywordDensity >= 0.5 && score.keywordDensity <= 2.5} />
                <MetricRow label="Lisibilité" value={`${score.readability}/100`} good={score.readability >= 50} />
                <MetricRow label="Titres H2" value={`${score.h2Count}`} good={score.h2Count >= 2} />
                <MetricRow label="Titres H3" value={`${score.h3Count}`} good={score.h3Count >= 1} />
                <MetricRow label="Introduction" value={score.hasIntroduction ? 'Présente' : 'Absente'} good={score.hasIntroduction} />
                <MetricRow label="Conclusion" value={score.hasConclusion ? 'Présente' : 'Absente'} good={score.hasConclusion} />
              </div>

              {score.suggestions.length > 0 && (
                <div className="bg-white/5 border border-white/10 rounded-xl p-5">
                  <h3 className="text-sm font-medium text-foreground mb-3">
                    {score.suggestions.length} recommandation{score.suggestions.length > 1 ? 's' : ''}
                  </h3>
                  <ul className="space-y-2">
                    {score.suggestions.map((s, i) => (
                      <li key={i} className="flex gap-2 text-sm text-muted">
                        <span className="text-accent mt-0.5 shrink-0">•</span>
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center justify-center text-muted text-sm bg-white/5 border border-white/10 rounded-xl min-h-[300px]">
              {analyzeLoading ? 'Analyse en cours…' : 'Les résultats apparaîtront ici'}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
