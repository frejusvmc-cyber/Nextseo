/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Project } from '@/contexts/project-context'
import type { ReportType, ReportData, FullReportData, MensuelData, AuditData, GeoData, QuickwinsData } from './data'

// pptxgenjs utilise export= (CommonJS), on type les instances avec any
type Prs = any

const ACCENT = 'F5C518'
const BG     = '0A0A0A'
const CARD   = '141414'
const TEXT   = 'FAFAFA'
const MUTED  = '888888'
const GREEN  = '22c55e'
const RED    = 'ef4444'
const ORANGE = 'f97316'

const TYPE_LABELS: Record<ReportType | 'full', string> = {
  mensuel:   'Rapport mensuel SEO',
  audit:     "Rapport d'audit SEO",
  geo:       'Rapport Visibilité IA',
  quickwins: 'Rapport Quick Wins',
  full:      'Rapport complet SEO / GEO',
}

function evolColor(v: number, invertBetter = false): string {
  if (invertBetter) return v < 0 ? GREEN : RED
  return v > 0 ? GREEN : v < 0 ? RED : MUTED
}

function scoreColor(v: number): string {
  return v >= 70 ? GREEN : v >= 45 ? ACCENT : RED
}

async function addCover(prs: Prs, project: Project, type: ReportType | 'full', date: string) {
  const slide = prs.addSlide()
  slide.background = { color: BG }
  slide.addShape(prs.ShapeType.rect, { x: 0.5, y: 0.5, w: 0.6, h: 0.07, fill: { color: ACCENT } })
  slide.addText(project.name, { x: 0.5, y: 0.8, w: 9, h: 1.0, fontSize: 32, bold: true, color: TEXT, fontFace: 'Arial' })
  slide.addText(TYPE_LABELS[type], { x: 0.5, y: 1.8, w: 9, h: 0.5, fontSize: 16, color: ACCENT, fontFace: 'Arial' })
  slide.addText(project.siteUrl, { x: 0.5, y: 2.4, w: 9, h: 0.3, fontSize: 11, color: MUTED, fontFace: 'Arial' })
  slide.addText(date, { x: 0.5, y: 4.8, w: 9, h: 0.3, fontSize: 11, color: MUTED, fontFace: 'Arial' })
  slide.addText('Généré par NextSEO', { x: 0.5, y: 5.2, w: 9, h: 0.3, fontSize: 9, color: MUTED, fontFace: 'Arial' })
}

async function addMensuel(prs: Prs, data: MensuelData) {
  // Slide métriques
  const s1 = prs.addSlide()
  s1.background = { color: BG }
  s1.addText(`Performance — ${data.period}`, { x: 0.5, y: 0.3, w: 9, h: 0.4, fontSize: 14, bold: true, color: ACCENT })

  const metrics = [
    { label: 'Clics organiques', value: data.clicks.toLocaleString('fr-FR'), evol: data.clicksEvol },
    { label: 'Impressions',      value: data.impressions.toLocaleString('fr-FR'), evol: data.impressionsEvol },
    { label: 'CTR moyen',        value: `${data.avgCtr}%`, evol: data.ctrEvol },
    { label: 'Position moy.',    value: `${data.avgPosition}`, evol: data.positionEvol, invert: true },
  ]
  metrics.forEach((m, i) => {
    const x = 0.3 + i * 2.35
    s1.addShape(prs.ShapeType.roundRect, { x, y: 0.9, w: 2.1, h: 1.4, fill: { color: CARD }, line: { color: '1e1e1e', width: 1 } })
    s1.addText(m.label, { x, y: 0.95, w: 2.1, h: 0.3, fontSize: 8, color: MUTED, align: 'center' })
    s1.addText(m.value, { x, y: 1.3, w: 2.1, h: 0.6, fontSize: 22, bold: true, color: TEXT, align: 'center' })
    const ec = m.invert ? evolColor(m.evol, true) : evolColor(m.evol)
    s1.addText(`${m.evol > 0 ? '+' : ''}${m.evol}%`, { x, y: 1.95, w: 2.1, h: 0.25, fontSize: 10, color: ec, align: 'center' })
  })

  s1.addText('Faits marquants', { x: 0.5, y: 2.55, w: 9, h: 0.35, fontSize: 13, bold: true, color: ACCENT })
  data.highlights.forEach((h, i) => {
    s1.addText(`• ${h}`, { x: 0.5, y: 3.05 + i * 0.4, w: 9, h: 0.35, fontSize: 11, color: TEXT })
  })

  // Slide top keywords
  const s2 = prs.addSlide()
  s2.background = { color: BG }
  s2.addText('Top mots-clés', { x: 0.5, y: 0.3, w: 9, h: 0.4, fontSize: 14, bold: true, color: ACCENT })
  const headers = ['Mot-clé', 'Position', 'Clics', 'Tendance']
  const cols    = [4, 1.5, 1.5, 1.5]
  let xOff = 0.3
  headers.forEach((h, i) => {
    s2.addText(h, { x: xOff, y: 0.95, w: cols[i], h: 0.3, fontSize: 8, color: MUTED, bold: true })
    xOff += cols[i]
  })
  data.topKeywords.forEach((kw, row) => {
    const y = 1.4 + row * 0.5
    xOff = 0.3
    ;[kw.keyword, `${kw.position}`, kw.clicks.toLocaleString('fr-FR'), kw.trend === 'hausse' ? '▲' : kw.trend === 'baisse' ? '▼' : '—'].forEach((v, i) => {
      s2.addText(v, {
        x: xOff, y, w: cols[i], h: 0.4, fontSize: 10, color:
          i === 3 ? (kw.trend === 'hausse' ? GREEN : kw.trend === 'baisse' ? RED : MUTED) : TEXT,
      })
      xOff += cols[i]
    })
  })
}

async function addAudit(prs: Prs, data: AuditData) {
  const s = prs.addSlide()
  s.background = { color: BG }
  s.addText(`Audit SEO — ${data.date}`, { x: 0.5, y: 0.3, w: 9, h: 0.4, fontSize: 14, bold: true, color: ACCENT })
  s.addText(`${data.global}`, { x: 0.3, y: 0.85, w: 1.4, h: 1.2, fontSize: 48, bold: true, color: scoreColor(data.global), align: 'center' })
  s.addText('/ 100', { x: 0.3, y: 1.9, w: 1.4, h: 0.3, fontSize: 10, color: MUTED, align: 'center' })

  const dims = Object.entries(data.scores) as [string, number][]
  dims.forEach(([k, v], i) => {
    const y = 0.95 + i * 0.6
    const label = { technique: 'Technique', contenu: 'Contenu', performance: 'Performance', maillage: 'Maillage', geoReadiness: 'GEO Readiness' }[k] ?? k
    s.addText(label, { x: 2, y, w: 2.5, h: 0.35, fontSize: 10, color: TEXT })
    s.addShape(prs.ShapeType.rect, { x: 4.6, y: y + 0.1, w: 4.5, h: 0.15, fill: { color: '1e1e1e' } })
    s.addShape(prs.ShapeType.rect, { x: 4.6, y: y + 0.1, w: 4.5 * v / 100, h: 0.15, fill: { color: scoreColor(v) } })
    s.addText(`${v}`, { x: 9.2, y, w: 0.5, h: 0.35, fontSize: 9, color: scoreColor(v) })
  })

  const s2 = prs.addSlide()
  s2.background = { color: BG }
  s2.addText('Problèmes & Recommandations', { x: 0.5, y: 0.3, w: 9, h: 0.4, fontSize: 14, bold: true, color: ACCENT })
  data.issues.forEach((issue, i) => {
    const y = 0.9 + i * 0.55
    const pc = issue.priority === 'haute' ? RED : issue.priority === 'moyenne' ? ORANGE : GREEN
    s2.addText(issue.priority.toUpperCase(), { x: 0.3, y, w: 1.2, h: 0.35, fontSize: 8, bold: true, color: pc })
    s2.addText(issue.title, { x: 1.6, y, w: 6, h: 0.35, fontSize: 10, color: TEXT })
    s2.addText(`${issue.count}`, { x: 8, y, w: 1.5, h: 0.35, fontSize: 10, color: MUTED, align: 'right' })
  })
  s2.addText('Recommandations', { x: 0.5, y: 3.9, w: 9, h: 0.35, fontSize: 12, bold: true, color: ACCENT })
  data.recommendations.slice(0, 3).forEach((r, i) => {
    s2.addText(`• ${r}`, { x: 0.5, y: 4.35 + i * 0.4, w: 9, h: 0.35, fontSize: 10, color: TEXT })
  })
}

async function addGeo(prs: Prs, data: GeoData) {
  const s = prs.addSlide()
  s.background = { color: BG }
  s.addText(`Visibilité IA — ${data.date}`, { x: 0.5, y: 0.3, w: 9, h: 0.4, fontSize: 14, bold: true, color: ACCENT })
  s.addText(`${data.global}`, { x: 0.3, y: 0.85, w: 1.6, h: 1.2, fontSize: 48, bold: true, color: scoreColor(data.global), align: 'center' })
  s.addText('Score global', { x: 0.3, y: 1.9, w: 1.6, h: 0.3, fontSize: 9, color: MUTED, align: 'center' })

  ;[['Présence', data.presence], ['Pertinence', data.pertinence], ['Profondeur', data.profondeur]].forEach(([label, v], i) => {
    const y = 0.95 + i * 0.55
    s.addText(String(label), { x: 2.1, y, w: 2, h: 0.35, fontSize: 10, color: TEXT })
    s.addShape(prs.ShapeType.rect, { x: 4.2, y: y + 0.1, w: 4.5, h: 0.15, fill: { color: '1e1e1e' } })
    s.addShape(prs.ShapeType.rect, { x: 4.2, y: y + 0.1, w: 4.5 * Number(v) / 100, h: 0.15, fill: { color: scoreColor(Number(v)) } })
    s.addText(`${v}`, { x: 8.8, y, w: 0.8, h: 0.35, fontSize: 9, color: scoreColor(Number(v)) })
  })

  s.addText('Scores par LLM', { x: 0.5, y: 2.7, w: 9, h: 0.35, fontSize: 12, bold: true, color: ACCENT })
  data.byLLM.forEach((item, i) => {
    const y = 3.15 + i * 0.42
    s.addText(item.llm, { x: 0.5, y, w: 2, h: 0.3, fontSize: 10, color: TEXT })
    s.addShape(prs.ShapeType.rect, { x: 2.6, y: y + 0.08, w: 5.5, h: 0.14, fill: { color: '1e1e1e' } })
    s.addShape(prs.ShapeType.rect, { x: 2.6, y: y + 0.08, w: 5.5 * item.score / 100, h: 0.14, fill: { color: scoreColor(item.score) } })
    s.addText(`${item.score}`, { x: 8.3, y, w: 1, h: 0.3, fontSize: 9, color: scoreColor(item.score) })
  })
}

async function addQuickwins(prs: Prs, data: QuickwinsData) {
  const s = prs.addSlide()
  s.background = { color: BG }
  s.addText(`Actions prioritaires — ${data.date}`, { x: 0.5, y: 0.3, w: 9, h: 0.4, fontSize: 14, bold: true, color: ACCENT })
  const headers = ['Action', 'Impact', 'Effort', 'Délai', 'Gain']
  const widths  = [3.5, 1, 1, 1, 1.5]
  let xOff = 0.3
  headers.forEach((h, i) => {
    s.addText(h, { x: xOff, y: 0.9, w: widths[i], h: 0.3, fontSize: 8, color: MUTED, bold: true })
    xOff += widths[i]
  })
  data.actions.slice(0, 8).forEach((action, row) => {
    const y = 1.35 + row * 0.52
    xOff = 0.3
    const ic = action.impact === 'Haute' ? GREEN : action.impact === 'Moyenne' ? ACCENT : MUTED
    const ec = action.effort === 'Faible' ? GREEN : action.effort === 'Moyen' ? ACCENT : RED
    ;[action.title, action.impact, action.effort, action.delay, action.gain].forEach((v, i) => {
      const color = i === 1 ? ic : i === 2 ? ec : i === 4 ? ACCENT : TEXT
      s.addText(v, { x: xOff, y, w: widths[i], h: 0.42, fontSize: 9, color, valign: 'middle' })
      xOff += widths[i]
    })
  })
}

export async function generatePptx(
  type: ReportType | 'full',
  data: ReportData | FullReportData,
  project: Project,
  filename: string
) {
  const pptxgen = (await import('pptxgenjs')).default
  const prs = new pptxgen()
  prs.layout = 'LAYOUT_WIDE'
  prs.subject = TYPE_LABELS[type]
  prs.company = 'NextSEO'

  const date = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })

  await addCover(prs, project, type, date)

  if (type === 'full') {
    const d = data as FullReportData
    await addMensuel(prs, d.mensuel)
    await addAudit(prs, d.audit)
    await addGeo(prs, d.geo)
    await addQuickwins(prs, d.quickwins)
  } else if (type === 'mensuel')  { await addMensuel(prs, data as MensuelData) }
  else if (type === 'audit')      { await addAudit(prs, data as AuditData) }
  else if (type === 'geo')        { await addGeo(prs, data as GeoData) }
  else                             { await addQuickwins(prs, data as QuickwinsData) }

  await prs.writeFile({ fileName: filename })
}
