export default function ChatPage() {
  return (
    <div className="flex h-full flex-col">
      <h1 className="text-2xl font-medium text-foreground">Chat</h1>
      <p className="mt-2 text-sm text-muted">
        Module conversationnel — sera implemente au Sprint 1.
      </p>

      {/* Zone de chat placeholder */}
      <div className="mt-6 flex flex-1 flex-col rounded-lg border border-border bg-surface">
        <div className="flex-1 p-6">
          <p className="text-sm text-muted">
            Connectez votre site pour demarrer l&apos;analyse automatique.
          </p>
        </div>
        <div className="border-t border-border p-4">
          <input
            type="text"
            placeholder="Posez votre question SEO..."
            disabled
            className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted/50 focus:border-accent focus:outline-none disabled:opacity-50"
          />
        </div>
      </div>
    </div>
  )
}
