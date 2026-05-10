'use client'

import { useSession, signOut } from 'next-auth/react'

export function Header() {
  const { data: session } = useSession()

  return (
    <header className="flex h-14 items-center justify-between border-b border-border bg-background px-6">
      {/* Selecteur de projet (placeholder pour Sprint 1) */}
      <div className="flex items-center gap-3">
        <span className="text-sm text-muted">Projet :</span>
        <button className="rounded-lg border border-border bg-surface px-3 py-1.5 text-sm text-foreground transition-colors hover:border-accent">
          Selectionner un site
        </button>
      </div>

      {/* Profil utilisateur */}
      <div className="flex items-center gap-3">
        {session?.user?.name && (
          <span className="text-sm text-muted">{session.user.name}</span>
        )}
        {session?.user?.image ? (
          <img
            src={session.user.image}
            alt=""
            className="h-8 w-8 rounded-full border border-border"
          />
        ) : (
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-surface text-xs text-muted">
            {session?.user?.name?.[0] ?? '?'}
          </div>
        )}
        <button
          onClick={() => signOut({ callbackUrl: '/login' })}
          className="text-xs text-muted transition-colors hover:text-foreground"
        >
          Deconnexion
        </button>
      </div>
    </header>
  )
}
