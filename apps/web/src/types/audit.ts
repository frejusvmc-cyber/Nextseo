export interface AuditIssue {
  id: string
  priority: 'critical' | 'high' | 'medium' | 'low'
  category: 'technique' | 'contenu' | 'performance' | 'maillage' | 'geo'
  title: string
  description: string
  pages: string[]
  recommendation: string
}

export interface AuditResult {
  id: string
  projectId: string
  status: 'completed'
  score: number
  breakdown: {
    technique: number
    contenu: number
    performance: number
    maillage: number
    geo: number
  }
  issues: AuditIssue[]
  pagesCount: number
  createdAt: string
}
