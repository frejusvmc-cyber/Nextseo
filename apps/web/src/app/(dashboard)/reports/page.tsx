'use client'

import { useState } from 'react'
import dynamic from 'next/dynamic'
import { useProject } from '@/contexts/project-context'
import { genReportData } from '@/lib/reports/data'
import type { ReportType as LibReportType, ReportData, FullReportData } from '@/lib/reports/data'

type PageReportType = LibReportType | 'full'
type ExportFormat = 'pdf' | 'pptx' | 'lien'

// Chargement client uniquement (PDF + PPTX sont client-side)
const PdfDownloadBtn = dynamic(
  () => import('@/components/reports/pdf-download-btn').then((m) => m.PdfDownloadBtn),
  { ssr: false }
)

interface ReportConfig {
  id: PageReportType
  label: string
  description: string
  sections: string[]
}

const REPORT_TYPES: ReportConfig[] = [
  {
    id: 'mensuel',
    label: 'Rapport mensuel',
    description: 'Synthèse trafic, tendances mots-clés, évolutions de positions',
    sections: ['Résumé exécutif', 'Trafic organique', 'Positions', 'Mots-clés en hausse'],
  },
  {
    id: 'audit',
    label: "Rapport d'audit",
    description: 'Résultats complets de l\'audit SEO technique et contenu',
    sections: ['Score global', 'Problèmes techniques', 'Contenu', 'Maillage', 'Recommandations'],
  },
  {
    id: 'geo',
    label: 'Rapport GEO / IA',
    description: 'Visibilité dans les LLMs et moteurs IA par thématique',
    sections: ['Score AI Visibility', 'Par LLM', 'Profondeur', 'Opportunités IA'],
  },
  {
    id: 'quickwins',
    label: 'Quick wins',
    description: 'Actions prioritaires à fort ROI pour améliorer rapidement le SEO',
    sections: ['Top 10 actions', 'Impact vs effort', 'Délai estimé', 'Gain attendu'],
  },
  {
    id: 'full',
    label: 'Rapport complet',
    description: 'Rapport exhaustif incluant tous les modules disponibles',
    sections: ['Mensuel', 'Audit', 'GEO', 'Quick wins'],
  },
]

const FORMAT_OPTIONS: { id: ExportFormat; label: string; desc: string }[] = [
  { id: 'pdf',  label: 'PDF',              desc: 'Document imprimable, idéal pour partager avec un client' },
  { id: 'pptx', label: 'PowerPoint',       desc: 'Présentation modifiable pour vos rendez-vous' },
  { id: 'lien', label: 'Lien de partage',  desc: 'Lien copiable vers une version web du rapport' },
]

const TYPE_BADGE: Record<PageReportType, string> = {
  mensuel:   'bg-blue-500/20 text-blue-400',
  audit:     'bg-orange-500/20 text-orange-400',
  geo:       'bg-purple-500/20 text-purple-400',
  quickwins: 'bg-green-500/20 text-green-400',
  full:      'bg-accent/20 text-accent',
}

const TYPE_LABELS: Record<PageReportType, string> = {
  mensuel: 'Mensuel', audit: 'Audit', geo: 'GEO', quickwins: 'Quick wins', full: 'Complet',
}

interface GeneratedReport {
  id: string
  type: PageReportType
  format: ExportFormat
  name: string
  createdAt: string
  data: ReportData | FullReportData
}

export default function ReportsPage() {
  const { activeProject } = useProject()
  const [selectedType, setSelectedType] = useState<PageReportType>('mensuel')
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>('pdf')
  const [generating, setGenerating] = useState(false)
  const [reports, setReports] = useState<GeneratedReport[]>([])
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const config = REPORT_TYPES.find((r) => r.id === selectedType)!

  async function generate() {
    if (!activeProject) return
    setGenerating(true)

    // Délai UX réaliste pour la génération des données
    await new Promise((r) => setTimeout(r, 800))

    const data = genReportData(selectedType as LibReportType, activeProject)

    if (selectedFormat === 'pptx') {
      const { generatePptx } = await import('@/lib/reports/gen-pptx')
      const filename = `nextseo-${selectedType}-${activeProject.name.toLowerCase().replace(/\s+/g, '-')}-${new Date().toISOString().slice(0, 10)}.pptx`
      await generatePptx(selectedType, data, activeProject, filename)
      setGenerating(false)
      return
    }

    const newReport: GeneratedReport = {
      id: crypto.randomUUID(),
      type: selectedType,
      format: selectedFormat,
      name: `${TYPE_LABELS[selectedType]} — ${activeProject.name} — ${new Date().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}`,
      createdAt: new Date().toISOString().slice(0, 10),
      data,
    }

    setReports((prev) => [newReport, ...prev])
    setGenerating(false)
  }

  function copyShareLink(id: string) {
    navigator.clipboard.writeText(`${window.location.origin}/reports/view/${id}`)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-medium text-foreground">Rapports</h1>
        <p className="text-sm text-muted mt-1">Génération et export de rapports SEO et GEO</p>
      </div>

      {!activeProject && (
        <div className="bg-accent/10 border border-accent/30 rounded-xl p-4 text-sm text-accent">
          Sélectionnez un projet pour générer des rapports.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          <div className="bg-white/5 border border-white/10 rounded-xl p-6">
            <h2 className="text-base font-medium text-foreground mb-4">Type de rapport</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {REPORT_TYPES.map((rt) => (
                <button
                  key={rt.id}
                  onClick={() => setSelectedType(rt.id)}
                  className={`text-left p-4 rounded-xl border transition-all ${
                    selectedType === rt.id
                      ? 'border-accent bg-accent/10'
                      : 'border-white/10 bg-white/5 hover:border-white/20'
                  }`}
                >
                  <div className="mb-1.5">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${TYPE_BADGE[rt.id]}`}>
                      {TYPE_LABELS[rt.id]}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-foreground">{rt.label}</p>
                  <p className="text-xs text-muted mt-1">{rt.description}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-xl p-6">
            <h2 className="text-base font-medium text-foreground mb-4">Format d'export</h2>
            <div className="space-y-3">
              {FORMAT_OPTIONS.map((fmt) => (
                <label
                  key={fmt.id}
                  className={`flex items-center gap-4 p-4 rounded-xl border cursor-pointer transition-all ${
                    selectedFormat === fmt.id
                      ? 'border-accent bg-accent/10'
                      : 'border-white/10 bg-white/5 hover:border-white/20'
                  }`}
                >
                  <input
                    type="radio"
                    name="format"
                    value={fmt.id}
                    checked={selectedFormat === fmt.id}
                    onChange={() => setSelectedFormat(fmt.id)}
                    className="accent-accent"
                  />
                  <div>
                    <p className="text-sm font-medium text-foreground">{fmt.label}</p>
                    <p className="text-xs text-muted">{fmt.desc}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-white/5 border border-white/10 rounded-xl p-6">
            <h2 className="text-base font-medium text-foreground mb-4">Contenu du rapport</h2>
            <ul className="space-y-2">
              {config.sections.map((s) => (
                <li key={s} className="flex items-center gap-2 text-sm text-muted">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent shrink-0" />
                  {s}
                </li>
              ))}
            </ul>

            <div className="border-t border-white/10 mt-5 pt-5">
              <p className="text-xs text-muted mb-1">Projet</p>
              <p className="text-sm text-foreground font-medium">{activeProject?.name ?? '—'}</p>
              <p className="text-xs text-muted mt-1">{activeProject?.siteUrl ?? ''}</p>
            </div>

            <button
              onClick={generate}
              disabled={generating || !activeProject}
              className="mt-5 w-full py-2.5 bg-accent text-black text-sm font-medium rounded-lg hover:bg-accent/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {generating ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-3.5 h-3.5 border-2 border-black/40 border-t-black rounded-full animate-spin" />
                  {selectedFormat === 'pptx' ? 'Export PPTX…' : 'Génération…'}
                </span>
              ) : selectedFormat === 'pptx' ? 'Exporter en PPTX' : 'Générer le rapport'}
            </button>
          </div>

          {reports.length > 0 && selectedFormat === 'pdf' && (
            <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4 text-sm text-green-400">
              Rapport prêt — utilisez le bouton PDF dans le tableau.
            </div>
          )}
        </div>
      </div>

      {/* Rapports générés */}
      {reports.length > 0 && (
        <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-white/10">
            <h2 className="text-base font-medium text-foreground">Rapports générés</h2>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5 text-xs text-muted">
                <th className="text-left px-6 py-3 font-medium">Nom</th>
                <th className="text-left px-4 py-3 font-medium">Type</th>
                <th className="text-left px-4 py-3 font-medium">Format</th>
                <th className="text-left px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {reports.map((r) => (
                <tr key={r.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="px-6 py-3 text-foreground">{r.name}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${TYPE_BADGE[r.type]}`}>
                      {TYPE_LABELS[r.type]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted uppercase text-xs">{r.format}</td>
                  <td className="px-4 py-3 text-muted">{r.createdAt}</td>
                  <td className="px-4 py-3 text-right">
                    {r.format === 'pdf' && activeProject && (
                      <PdfDownloadBtn
                        type={r.type as LibReportType}
                        data={r.data}
                        project={activeProject}
                        filename={`nextseo-${r.type}-${activeProject.name.toLowerCase().replace(/\s+/g, '-')}-${r.createdAt}.pdf`}
                        className="text-xs text-accent hover:text-accent/80 transition-colors"
                      >
                        Télécharger PDF
                      </PdfDownloadBtn>
                    )}
                    {r.format === 'lien' && (
                      <button
                        onClick={() => copyShareLink(r.id)}
                        className="text-xs text-accent hover:text-accent/80 transition-colors"
                      >
                        {copiedId === r.id ? 'Lien copié !' : 'Copier le lien'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {reports.length === 0 && (
        <div className="bg-white/5 border border-white/10 rounded-xl px-6 py-10 text-sm text-muted text-center">
          Aucun rapport généré. Choisissez un type et un format, puis cliquez sur "Générer".
        </div>
      )}
    </div>
  )
}
