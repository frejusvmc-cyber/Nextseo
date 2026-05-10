import { Document, Page, View, Text, StyleSheet } from '@react-pdf/renderer'
import type { Project } from '@/contexts/project-context'
import type {
  ReportType, MensuelData, AuditData, GeoData, QuickwinsData, ReportData, FullReportData,
} from './data'

// ─── Palette ──────────────────────────────────────────────────────────────────
const BG    = '#0A0A0A'
const CARD  = '#141414'
const LINE  = '#1e1e1e'
const ACCENT = '#F5C518'
const TEXT  = '#FAFAFA'
const MUTED = '#888888'
const GREEN = '#22c55e'
const RED   = '#ef4444'
const ORANGE = '#f97316'

const S = StyleSheet.create({
  page:     { backgroundColor: BG, color: TEXT, padding: 48, fontSize: 10, fontFamily: 'Helvetica' },
  coverPage:{ backgroundColor: BG, color: TEXT, padding: 48, fontSize: 10, fontFamily: 'Helvetica', justifyContent: 'space-between' },

  // Cover
  coverAccent:  { width: 48, height: 4, backgroundColor: ACCENT, marginBottom: 32 },
  coverTitle:   { fontSize: 28, fontFamily: 'Helvetica-Bold', color: TEXT, marginBottom: 8 },
  coverSub:     { fontSize: 14, color: ACCENT, fontFamily: 'Helvetica-Bold', marginBottom: 4 },
  coverUrl:     { fontSize: 10, color: MUTED, marginTop: 8 },
  coverFooter:  { fontSize: 9, color: MUTED },

  // Section
  sectionTitle: { fontSize: 13, fontFamily: 'Helvetica-Bold', color: ACCENT, marginBottom: 14, paddingBottom: 6, borderBottomWidth: 1, borderBottomColor: LINE },

  // Metric cards row
  row:    { flexDirection: 'row', gap: 12 },
  card:   { flex: 1, backgroundColor: CARD, borderRadius: 8, padding: 14 },
  cardLabel:  { fontSize: 8, color: MUTED, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6 },
  cardValue:  { fontSize: 20, fontFamily: 'Helvetica-Bold', color: TEXT },
  cardEvol:   { fontSize: 9, marginTop: 4 },

  // Table
  table:       { marginTop: 10 },
  tableHead:   { flexDirection: 'row', backgroundColor: LINE, borderRadius: 4, paddingVertical: 6, paddingHorizontal: 8 },
  tableRow:    { flexDirection: 'row', paddingVertical: 7, paddingHorizontal: 8, borderBottomWidth: 1, borderBottomColor: LINE },
  tableCell:   { flex: 1, fontSize: 9, color: TEXT },
  tableHeadTxt:{ flex: 1, fontSize: 8, color: MUTED, textTransform: 'uppercase' },

  // Bar
  barBg:   { height: 6, backgroundColor: LINE, borderRadius: 3, marginTop: 4 },
  barFill: { height: 6, borderRadius: 3 },

  // Badges
  badgeHigh: { color: RED,    fontSize: 8, fontFamily: 'Helvetica-Bold' },
  badgeMid:  { color: ORANGE, fontSize: 8, fontFamily: 'Helvetica-Bold' },
  badgeLow:  { color: GREEN,  fontSize: 8, fontFamily: 'Helvetica-Bold' },

  // Misc
  sep:        { height: 1, backgroundColor: LINE, marginVertical: 20 },
  bullet:     { flexDirection: 'row', gap: 8, marginBottom: 8 },
  bulletDot:  { width: 4, height: 4, borderRadius: 2, backgroundColor: ACCENT, marginTop: 3 },
  bulletText: { flex: 1, fontSize: 10, color: TEXT, lineHeight: 1.5 },
  space:      { marginBottom: 20 },
})

// ─── Helpers ──────────────────────────────────────────────────────────────────
function evolColor(v: number, invertBetter = false): string {
  if (invertBetter) return v < 0 ? GREEN : RED
  return v > 0 ? GREEN : v < 0 ? RED : MUTED
}

function Metric({ label, value, evol, invertBetter }: { label: string; value: string; evol?: number; invertBetter?: boolean }) {
  return (
    <View style={S.card}>
      <Text style={S.cardLabel}>{label}</Text>
      <Text style={S.cardValue}>{value}</Text>
      {evol !== undefined && (
        <Text style={[S.cardEvol, { color: evolColor(evol, invertBetter) }]}>
          {evol > 0 ? '+' : ''}{evol}%
        </Text>
      )}
    </View>
  )
}

function ScoreBar({ label, value }: { label: string; value: number }) {
  const color = value >= 70 ? GREEN : value >= 50 ? ACCENT : RED
  return (
    <View style={{ marginBottom: 10 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
        <Text style={{ fontSize: 9, color: TEXT }}>{label}</Text>
        <Text style={{ fontSize: 9, color: color, fontFamily: 'Helvetica-Bold' }}>{value}/100</Text>
      </View>
      <View style={S.barBg}>
        <View style={[S.barFill, { width: `${value}%`, backgroundColor: color }]} />
      </View>
    </View>
  )
}

function Bullet({ text }: { text: string }) {
  return (
    <View style={S.bullet}>
      <View style={S.bulletDot} />
      <Text style={S.bulletText}>{text}</Text>
    </View>
  )
}

// ─── Cover ────────────────────────────────────────────────────────────────────
const TYPE_LABELS: Record<ReportType | 'full', string> = {
  mensuel: 'Rapport mensuel SEO',
  audit: 'Rapport d\'audit SEO',
  geo: 'Rapport Visibilité IA',
  quickwins: 'Rapport Quick Wins',
  full: 'Rapport complet SEO / GEO',
}

function Cover({ project, type, date }: { project: Project; type: ReportType | 'full'; date: string }) {
  return (
    <Page style={S.coverPage}>
      <View>
        <View style={S.coverAccent} />
        <Text style={S.coverTitle}>{project.name}</Text>
        <Text style={S.coverSub}>{TYPE_LABELS[type]}</Text>
        <Text style={S.coverUrl}>{project.siteUrl}</Text>
      </View>
      <View>
        <Text style={{ fontSize: 12, color: MUTED, marginBottom: 4 }}>{date}</Text>
        <Text style={S.coverFooter}>Généré par NextSEO — outil de suivi SEO et GEO</Text>
      </View>
    </Page>
  )
}

// ─── Pages de contenu ─────────────────────────────────────────────────────────
function MensuelPage({ data }: { data: MensuelData }) {
  return (
    <>
      <Page style={S.page}>
        <Text style={S.sectionTitle}>Performance — {data.period}</Text>
        <View style={[S.row, S.space]}>
          <Metric label="Clics organiques"  value={data.clicks.toLocaleString('fr-FR')} evol={data.clicksEvol} />
          <Metric label="Impressions"       value={data.impressions.toLocaleString('fr-FR')} evol={data.impressionsEvol} />
        </View>
        <View style={[S.row, S.space]}>
          <Metric label="CTR moyen"         value={`${data.avgCtr}%`} evol={data.ctrEvol} />
          <Metric label="Position moyenne"  value={`${data.avgPosition}`} evol={data.positionEvol} invertBetter />
        </View>

        <Text style={S.sectionTitle}>Faits marquants</Text>
        <View style={S.space}>
          {data.highlights.map((h, i) => <Bullet key={i} text={h} />)}
        </View>
      </Page>

      <Page style={S.page}>
        <Text style={S.sectionTitle}>Top mots-clés</Text>
        <View style={S.table}>
          <View style={S.tableHead}>
            <Text style={S.tableHeadTxt}>Mot-clé</Text>
            <Text style={[S.tableHeadTxt, { flex: 0.5, textAlign: 'right' }]}>Position</Text>
            <Text style={[S.tableHeadTxt, { flex: 0.5, textAlign: 'right' }]}>Clics</Text>
            <Text style={[S.tableHeadTxt, { flex: 0.5, textAlign: 'right' }]}>Tendance</Text>
          </View>
          {data.topKeywords.map((kw, i) => (
            <View key={i} style={S.tableRow}>
              <Text style={S.tableCell}>{kw.keyword}</Text>
              <Text style={[S.tableCell, { flex: 0.5, textAlign: 'right' }]}>{kw.position}</Text>
              <Text style={[S.tableCell, { flex: 0.5, textAlign: 'right' }]}>{kw.clicks.toLocaleString('fr-FR')}</Text>
              <Text style={[S.tableCell, { flex: 0.5, textAlign: 'right', color: kw.trend === 'hausse' ? GREEN : kw.trend === 'baisse' ? RED : MUTED }]}>
                {kw.trend === 'hausse' ? '▲' : kw.trend === 'baisse' ? '▼' : '—'}
              </Text>
            </View>
          ))}
        </View>
      </Page>
    </>
  )
}

function AuditPage({ data }: { data: AuditData }) {
  const scoreColor = data.global >= 70 ? GREEN : data.global >= 50 ? ACCENT : RED
  return (
    <Page style={S.page}>
      <Text style={S.sectionTitle}>Score global — {data.date}</Text>
      <View style={[S.row, { marginBottom: 20 }]}>
        <View style={[S.card, { flex: 0.4, alignItems: 'center', justifyContent: 'center' }]}>
          <Text style={[S.cardValue, { fontSize: 36, color: scoreColor }]}>{data.global}</Text>
          <Text style={[S.cardLabel, { textAlign: 'center', marginTop: 4 }]}>/ 100</Text>
        </View>
        <View style={{ flex: 1 }}>
          <ScoreBar label="Technique"      value={data.scores.technique} />
          <ScoreBar label="Contenu"        value={data.scores.contenu} />
          <ScoreBar label="Performance"    value={data.scores.performance} />
          <ScoreBar label="Maillage"       value={data.scores.maillage} />
          <ScoreBar label="GEO Readiness"  value={data.scores.geoReadiness} />
        </View>
      </View>

      <Text style={S.sectionTitle}>Problèmes détectés</Text>
      <View style={S.table}>
        <View style={S.tableHead}>
          <Text style={S.tableHeadTxt}>Priorité</Text>
          <Text style={[S.tableHeadTxt, { flex: 3 }]}>Problème</Text>
          <Text style={[S.tableHeadTxt, { textAlign: 'right' }]}>Occurrences</Text>
        </View>
        {data.issues.map((issue, i) => (
          <View key={i} style={S.tableRow}>
            <Text style={issue.priority === 'haute' ? S.badgeHigh : issue.priority === 'moyenne' ? S.badgeMid : S.badgeLow}>
              {issue.priority.toUpperCase()}
            </Text>
            <Text style={[S.tableCell, { flex: 3 }]}>{issue.title}</Text>
            <Text style={[S.tableCell, { textAlign: 'right' }]}>{issue.count}</Text>
          </View>
        ))}
      </View>

      <View style={S.sep} />
      <Text style={S.sectionTitle}>Recommandations prioritaires</Text>
      {data.recommendations.map((r, i) => <Bullet key={i} text={r} />)}
    </Page>
  )
}

function GeoPage({ data }: { data: GeoData }) {
  const scoreColor = data.global >= 60 ? GREEN : data.global >= 35 ? ACCENT : RED
  return (
    <Page style={S.page}>
      <Text style={S.sectionTitle}>Visibilité IA — {data.date}</Text>
      <View style={[S.row, S.space]}>
        <View style={[S.card, { flex: 0.5, alignItems: 'center', justifyContent: 'center' }]}>
          <Text style={S.cardLabel}>Score global</Text>
          <Text style={[S.cardValue, { fontSize: 32, color: scoreColor }]}>{data.global}</Text>
          <Text style={[S.cardLabel, { marginTop: 2 }]}>/ 100</Text>
        </View>
        <View style={{ flex: 1 }}>
          <ScoreBar label="Présence"    value={data.presence} />
          <ScoreBar label="Pertinence"  value={data.pertinence} />
          <ScoreBar label="Profondeur"  value={data.profondeur} />
        </View>
      </View>

      <Text style={S.sectionTitle}>Scores par LLM</Text>
      <View style={[S.table, S.space]}>
        {data.byLLM.map((item, i) => (
          <View key={i} style={{ marginBottom: 8 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 3 }}>
              <Text style={{ fontSize: 9, color: TEXT }}>{item.llm}</Text>
              <Text style={{ fontSize: 9, color: item.score >= 60 ? GREEN : item.score >= 35 ? ACCENT : RED, fontFamily: 'Helvetica-Bold' }}>{item.score}/100</Text>
            </View>
            <View style={S.barBg}>
              <View style={[S.barFill, { width: `${item.score}%`, backgroundColor: item.score >= 60 ? GREEN : item.score >= 35 ? ACCENT : RED }]} />
            </View>
          </View>
        ))}
      </View>

      <Text style={S.sectionTitle}>Opportunités IA</Text>
      {data.opportunities.map((o, i) => <Bullet key={i} text={o} />)}
    </Page>
  )
}

function QuickwinsPage({ data }: { data: QuickwinsData }) {
  return (
    <Page style={S.page}>
      <Text style={S.sectionTitle}>Actions prioritaires — {data.date}</Text>
      <View style={S.table}>
        <View style={S.tableHead}>
          <Text style={[S.tableHeadTxt, { flex: 3 }]}>Action</Text>
          <Text style={S.tableHeadTxt}>Impact</Text>
          <Text style={S.tableHeadTxt}>Effort</Text>
          <Text style={S.tableHeadTxt}>Délai</Text>
          <Text style={S.tableHeadTxt}>Gain estimé</Text>
        </View>
        {data.actions.map((action, i) => (
          <View key={i} style={S.tableRow}>
            <Text style={[S.tableCell, { flex: 3 }]}>{action.title}</Text>
            <Text style={[S.tableCell, { color: action.impact === 'Haute' ? GREEN : action.impact === 'Moyenne' ? ACCENT : MUTED }]}>{action.impact}</Text>
            <Text style={[S.tableCell, { color: action.effort === 'Faible' ? GREEN : action.effort === 'Moyen' ? ACCENT : RED }]}>{action.effort}</Text>
            <Text style={[S.tableCell, { color: MUTED }]}>{action.delay}</Text>
            <Text style={[S.tableCell, { color: ACCENT }]}>{action.gain}</Text>
          </View>
        ))}
      </View>
    </Page>
  )
}

// ─── Document principal ───────────────────────────────────────────────────────
interface Props {
  type: ReportType | 'full'
  data: ReportData | FullReportData
  project: Project
  date: string
}

export function ReportDocument({ type, data, project, date }: Props) {
  return (
    <Document title={`${TYPE_LABELS[type]} — ${project.name}`} author="NextSEO">
      <Cover project={project} type={type} date={date} />

      {type === 'mensuel' && <MensuelPage data={data as MensuelData} />}
      {type === 'audit'   && <AuditPage   data={data as AuditData} />}
      {type === 'geo'     && <GeoPage     data={data as GeoData} />}
      {type === 'quickwins' && <QuickwinsPage data={data as QuickwinsData} />}
      {type === 'full' && (() => {
        const d = data as FullReportData
        return (
          <>
            <MensuelPage   data={d.mensuel} />
            <AuditPage     data={d.audit} />
            <GeoPage       data={d.geo} />
            <QuickwinsPage data={d.quickwins} />
          </>
        )
      })()}
    </Document>
  )
}
