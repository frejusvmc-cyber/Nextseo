export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-medium text-foreground">Dashboard</h1>
      <p className="text-sm text-muted">
        Connectez un site via Google Search Console pour commencer l&apos;analyse.
      </p>

      {/* Placeholder pour les metriques — sera complete au Sprint 1 */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {['Clics organiques', 'Impressions', 'CTR moyen', 'Position moyenne'].map(
          (label) => (
            <div
              key={label}
              className="rounded-lg border border-border bg-surface p-5"
            >
              <p className="text-xs text-muted">{label}</p>
              <p className="mt-2 text-2xl font-medium text-foreground">--</p>
            </div>
          )
        )}
      </div>
    </div>
  )
}
