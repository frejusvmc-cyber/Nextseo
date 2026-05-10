'use client'

import { useState, useRef, useEffect } from 'react'
import { useSession, signOut } from 'next-auth/react'
import { useProject } from '@/contexts/project-context'
import { CreateProjectModal } from '@/components/project/create-project-modal'
import { cn } from '@/lib/utils'

export function Header() {
  const { data: session } = useSession()
  const { projects, activeProject, setActiveProject } = useProject()
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <>
      <header className="flex h-14 items-center justify-between border-b border-border bg-background px-6">
        {/* Selecteur de projet */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setDropdownOpen((v) => !v)}
            className={cn(
              'flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm transition-colors',
              activeProject
                ? 'border-border bg-surface text-foreground hover:border-accent'
                : 'border-dashed border-border text-muted hover:border-accent hover:text-foreground'
            )}
          >
            {activeProject ? (
              <>
                <span className="h-2 w-2 rounded-full bg-success" />
                <span className="max-w-[180px] truncate">{activeProject.name}</span>
              </>
            ) : (
              <>
                <PlusIcon className="h-3.5 w-3.5" />
                <span>Sélectionner un site</span>
              </>
            )}
            <ChevronDownIcon className="h-3.5 w-3.5 text-muted" />
          </button>

          {dropdownOpen && (
            <div className="absolute left-0 top-full z-40 mt-1 w-60 rounded-lg border border-border bg-background py-1 shadow-xl">
              {projects.length > 0 && (
                <>
                  {projects.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => {
                        setActiveProject(p)
                        setDropdownOpen(false)
                      }}
                      className={cn(
                        'flex w-full items-center gap-2 px-3 py-2 text-left text-sm transition-colors hover:bg-surface',
                        activeProject?.id === p.id ? 'text-accent' : 'text-foreground'
                      )}
                    >
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-success" />
                      <span className="flex-1 truncate">{p.name}</span>
                      <span className="text-xs text-muted">{new URL(p.siteUrl).hostname}</span>
                    </button>
                  ))}
                  <div className="my-1 border-t border-border" />
                </>
              )}
              <button
                onClick={() => {
                  setDropdownOpen(false)
                  setShowCreateModal(true)
                }}
                className="flex w-full items-center gap-2 px-3 py-2 text-sm text-muted transition-colors hover:bg-surface hover:text-foreground"
              >
                <PlusIcon className="h-3.5 w-3.5" />
                Nouveau projet
              </button>
            </div>
          )}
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
            Déconnexion
          </button>
        </div>
      </header>

      {showCreateModal && <CreateProjectModal onClose={() => setShowCreateModal(false)} />}
    </>
  )
}

function PlusIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 5v14M5 12h14" />
    </svg>
  )
}

function ChevronDownIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}
