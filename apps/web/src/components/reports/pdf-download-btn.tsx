'use client'

import dynamic from 'next/dynamic'
import type { Project } from '@/contexts/project-context'
import type { ReportType, ReportData, FullReportData } from '@/lib/reports/data'

// @react-pdf/renderer ne supporte pas le SSR — chargement client uniquement
const PDFDownloadLink = dynamic(
  () => import('@react-pdf/renderer').then((m) => m.PDFDownloadLink),
  { ssr: false }
)

const ReportDocumentDynamic = dynamic(
  () => import('@/lib/reports/pdf-doc').then((m) => m.ReportDocument),
  { ssr: false }
)

interface Props {
  type: ReportType | 'full'
  data: ReportData | FullReportData
  project: Project
  filename: string
  className?: string
  children: React.ReactNode
}

export function PdfDownloadBtn({ type, data, project, filename, className, children }: Props) {
  const date = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })

  return (
    <PDFDownloadLink
      document={
        <ReportDocumentDynamic type={type} data={data} project={project} date={date} />
      }
      fileName={filename}
      className={className}
    >
      {({ loading }) => (loading ? 'Préparation…' : children)}
    </PDFDownloadLink>
  )
}
