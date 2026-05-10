'use client'

import { useProject } from '@/contexts/project-context'
import { CreateProjectModal } from '@/components/project/create-project-modal'
import { useState, useMemo } from 'react'

// Génère des données GSC mockées cohérentes basées sur l'ID du projet
function generateMockData(seed: string) {
  const hash = seed.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0)
  const rng = (offset: number) => {
    const x = Math.sin(hash + offset) * 10000
    return x - Math.floor(x)
  }

  const days = Array.from({ length: 28 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - 27 + i)
    const base = rng(i)
    return {
      date: d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }),
      clicks: Math.round(800 + base * 2000 + rng(i + 100) * 500),
      impressions: Math.round(12000 + base * 30000 + rng(i + 200) * 5000),
    }
  })

  const totalClicks = days.reduce((s, d) => s + d.clicks, 0)
  const totalImpressions = days.reduce((s, d) => s + d.impressions, 0)
  const ctr = (totalClicks / totalImpressions) * 100
  const position = 8 + rng(999) * 12

  const topPages = [
    { url: '/', clicks: Math.round(totalClicks * 0.28), impressions: Math.round(totalImpressions * 0.22), ctr: 12.4, pos: 2.1 },
    { url: '/blog/seo-2025', clicks: Math.round(totalClicks * 0.16), impressions: Math.round(totalImpressions * 0.18), ctr: 8.7, pos: 3.8 },
    { url: '/services', clicks: Math.round(totalClicks * 0.13), impressions: Math.round(totalImpressions * 0.14), ctr: 9.2, pos: 5.2 },
    { url: '/contact', clicks: Math.round(totalClicks * 0.09), impressions: Math.round(totalImpressions * 0.08), ctr: 11.3, pos: 6.7 },
    { url: '/a-propos', clicks: Math.round(totalClicks * 0.07), impressions: Math.round(totalImpressions * 0.07), ctr: 7.8, pos: 8.1 },
  ]

  const topQueries = [
    { query: 'référencement naturel', clicks: Math.round(totalClicks * 0.09), impressions: Math.round(totalImpressions * 0.12), ctr: 7.2, pos: 3.4 },
    { query: 'agence seo', clicks: Math.round(totalClicks * 0.07), impressions: Math.round(totalImpressions * 0.10), ctr: 6.8, pos: 4.9 },
    { query: 'audit seo gratuit', clicks: Math.round(totalClicks * 0.06), impressions: Math.round(totalImpressions * 0.09), ctr: 6.2, pos: 5.6 },
    { query: 'optimisation seo', clicks: Math.round(totalClicks * 0.05), impressions: Math.round(totalImpressions * 0.08), ctr: 5.9, pos: 7.2 },
    { query: 'consultant seo freelance', clicks: Math.round(totalClicks * 0.04), impressions: Math.round(totalImpressions * 0.06), ctr: 5.4, pos: 8.8 },
  ]

  return { days, totalClicks, totalImpressions, ctr, position, topPages, topQueries }
}

function fmt(n: number) {
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M'
  if (n >= 1000) return (n / 1000).toFixed(1) + 'k'
  return n.toString()
}

function SparklineChart({ data, color }: { data: number[]; color: string }) {
  const max = Math.max(...data)
  const min = Math.min(...data)
  const range = max - min || 1
  const W = 280
  const H = 60
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * W
    const y = H - ((v - min) / range) * (H - 8) - 4
    return `${x},${y}`
  })
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" preserveAspectRatio="none">
      <polyline points={pts.join(' ')} fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  )
}

export default function DashboardPage() {
  const { activeProject } = useProject()
  const [showCreate, setShowCreate] = useState(false)

  const data = useMemo(
    () => (activeProject ? generateMockData(activeProject.id) : null),
    [activeProject]
  )

  if (!activeProject) {
    return (
      <>
        <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
          <div className="rounded-full border border-border bg-surface p-5">
            <GlobeIcon className="h-8 w-8 text-muted" />
          </div>
          <div>
            <h2 className="text-lg font-medium text-foreground">Aucun projet</h2>
            <p className="mt-1 text-sm text-muted">
              Créez un projet pour commencer à analyser votre visibilité SEO.
            </p>
          </div>
          <button
            onClick={() => setShowCreate(true)}
            className="rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-background transition-colors hover:bg-accent-hover"
          >
            Créer mon premier projet
          </button>
        </div>
        {showCreate && <CreateProjectModal onClose={() => setShowCreate(false)} />}
      </>
    )
  }

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div>
        <h1 className="text-2xl font-medium text-foreground">{activeProject.name}</h1>
        <p className="mt-0.5 text-sm text-muted">
          {new URL(activeProject.siteUrl).hostname} · Google Search Console · 28 derniers jours
        </p>
      </div>

      {/* Métriques principales */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="Clics organiques"
          value={fmt(data!.totalClicks)}
          trend="+12%"
          up
          chart={<SparklineChart data={data!.days.map((d) => d.clicks)} color="#F5C518" />}
        />
        <MetricCard
          label="Impressions"
          value={fmt(data!.totalImpressions)}
          trend="+8%"
          up
          chart={<SparklineChart data={data!.days.map((d) => d.impressions)} color="#3B82F6" />}
        />
        <MetricCard
          label="CTR moyen"
          value={data!.ctr.toFixed(2) + '%'}
          trend="+0.4%"
          up
          chart={null}
        />
        <MetricCard
          label="Position moyenne"
          value={data!.position.toFixed(1)}
          trend="-0.8"
          up
          chart={null}
        />
      </div>

      {/* Graphique clics 28j */}
      <div className="rounded-lg border border-border bg-surface p-5">
        <h2 className="mb-4 text-sm font-medium text-foreground">Clics organiques — 28 jours</h2>
        <ClicksBarChart days={data!.days} />
      </div>

      {/* Tables */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <TableCard
          title="Top pages"
          headers={['Page', 'Clics', 'Impr.', 'CTR', 'Pos.']}
          rows={data!.topPages.map((r) => [
            r.url,
            fmt(r.clicks),
            fmt(r.impressions),
            r.ctr.toFixed(1) + '%',
            r.pos.toFixed(1),
          ])}
        />
        <TableCard
          title="Top requêtes"
          headers={['Requête', 'Clics', 'Impr.', 'CTR', 'Pos.']}
          rows={data!.topQueries.map((r) => [
            r.query,
            fmt(r.clicks),
            fmt(r.impressions),
            r.ctr.toFixed(1) + '%',
            r.pos.toFixed(1),
          ])}
        />
      </div>
    </div>
  )
}

function MetricCard({
  label,
  value,
  trend,
  up,
  chart,
}: {
  label: string
  value: string
  trend: string
  up: boolean
  chart: React.ReactNode
}) {
  return (
    <div className="rounded-lg border border-border bg-surface p-5">
      <p className="text-xs text-muted">{label}</p>
      <div className="mt-2 flex items-end justify-between">
        <p className="text-2xl font-medium text-foreground">{value}</p>
        <span className={`text-xs font-medium ${up ? 'text-success' : 'text-error'}`}>{trend}</span>
      </div>
      {chart && <div className="mt-3 h-10">{chart}</div>}
    </div>
  )
}

function ClicksBarChart({ days }: { days: { date: string; clicks: number }[] }) {
  const max = Math.max(...days.map((d) => d.clicks))
  return (
    <div className="flex h-32 items-end gap-0.5">
      {days.map((d, i) => (
        <div key={i} className="group relative flex flex-1 flex-col items-center justify-end">
          <div
            className="w-full rounded-sm bg-accent/60 transition-all group-hover:bg-accent"
            style={{ height: `${(d.clicks / max) * 100}%` }}
          />
          {/* Tooltip */}
          <div className="pointer-events-none absolute bottom-full mb-1 hidden flex-col items-center group-hover:flex">
            <span className="whitespace-nowrap rounded bg-foreground px-1.5 py-0.5 text-xs text-background shadow">
              {fmt(d.clicks)} — {d.date}
            </span>
          </div>
        </div>
      ))}
    </div>
  )
}

function TableCard({
  title,
  headers,
  rows,
}: {
  title: string
  headers: string[]
  rows: string[][]
}) {
  return (
    <div className="rounded-lg border border-border bg-surface">
      <div className="border-b border-border px-5 py-3">
        <h2 className="text-sm font-medium text-foreground">{title}</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-border">
              {headers.map((h) => (
                <th key={h} className="px-4 py-2.5 text-left font-medium text-muted">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} className="border-b border-border last:border-0 hover:bg-background/50">
                {row.map((cell, j) => (
                  <td key={j} className={`px-4 py-2.5 ${j === 0 ? 'font-mono text-foreground' : 'text-muted'}`}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function GlobeIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  )
}
