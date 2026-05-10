'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { useProject } from '@/contexts/project-context'
import { cn } from '@/lib/utils'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

const QUICK_PROMPTS = [
  'Analyse les quick wins SEO de mon site',
  'Quelles sont mes pages les mieux positionnées ?',
  'Comment améliorer mon CTR moyen ?',
  'Quels mots-clés cibler en priorité ?',
]

export default function ChatPage() {
  const { activeProject } = useProject()
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const send = useCallback(
    async (text: string) => {
      const trimmed = text.trim()
      if (!trimmed || loading) return

      const userMsg: Message = { role: 'user', content: trimmed }
      setMessages((prev) => [...prev, userMsg])
      setInput('')
      setLoading(true)

      const allMessages = [...messages, userMsg].map((m) => ({
        role: m.role,
        content: m.content,
      }))

      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: allMessages,
            projectContext: activeProject
              ? {
                  name: activeProject.name,
                  siteUrl: activeProject.siteUrl,
                  businessType: activeProject.businessType,
                  country: activeProject.country,
                }
              : null,
          }),
        })

        if (!res.ok) throw new Error('Erreur API')

        const reader = res.body!.getReader()
        const decoder = new TextDecoder()
        let assistantText = ''

        setMessages((prev) => [...prev, { role: 'assistant', content: '' }])

        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          assistantText += decoder.decode(value, { stream: true })
          setMessages((prev) => {
            const next = [...prev]
            next[next.length - 1] = { role: 'assistant', content: assistantText }
            return next
          })
        }
      } catch {
        setMessages((prev) => [
          ...prev,
          { role: 'assistant', content: 'Impossible de joindre Ollama. Vérifiez qu\'Ollama est démarré (`ollama serve`) et que le modèle est installé (`ollama pull llama3.2`).' },
        ])
      } finally {
        setLoading(false)
      }
    },
    [messages, loading, activeProject]
  )

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send(input)
    }
  }

  const isEmpty = messages.length === 0

  return (
    <div className="flex h-full flex-col">
      {/* En-tête */}
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-medium text-foreground">Chat SEO</h1>
          {activeProject && (
            <p className="mt-0.5 text-sm text-muted">
              Contexte : {activeProject.name} · {new URL(activeProject.siteUrl).hostname}
            </p>
          )}
        </div>
        {messages.length > 0 && (
          <button
            onClick={() => setMessages([])}
            className="text-xs text-muted transition-colors hover:text-foreground"
          >
            Nouvelle conversation
          </button>
        )}
      </div>

      {/* Zone de messages */}
      <div className="flex flex-1 flex-col overflow-hidden rounded-lg border border-border bg-surface">
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {isEmpty ? (
            <div className="flex h-full flex-col items-center justify-center gap-6 py-12">
              <div className="text-center">
                <p className="text-sm font-medium text-foreground">Assistant SEO</p>
                <p className="mt-1 text-xs text-muted">
                  {activeProject
                    ? `Posez vos questions sur ${activeProject.name}`
                    : 'Sélectionnez un projet pour un contexte personnalisé'}
                </p>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {QUICK_PROMPTS.map((p) => (
                  <button
                    key={p}
                    onClick={() => send(p)}
                    className="rounded-lg border border-border bg-background px-4 py-3 text-left text-xs text-muted transition-colors hover:border-accent hover:text-foreground"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {messages.map((msg, i) => (
                <ChatMessage key={i} message={msg} />
              ))}
              {loading && messages[messages.length - 1]?.role === 'user' && (
                <div className="flex gap-3">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-bold text-background">
                    AI
                  </div>
                  <div className="rounded-lg bg-background px-4 py-3">
                    <ThinkingDots />
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </>
          )}
        </div>

        {/* Zone de saisie */}
        <div className="border-t border-border p-3">
          <div className="flex items-end gap-2">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Posez votre question SEO… (Entrée pour envoyer)"
              disabled={loading}
              rows={1}
              className="flex-1 resize-none rounded-lg border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted/50 focus:border-accent focus:outline-none disabled:opacity-50"
              style={{ maxHeight: '120px', overflowY: 'auto' }}
            />
            <button
              onClick={() => send(input)}
              disabled={!input.trim() || loading}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent text-background transition-colors hover:bg-accent-hover disabled:opacity-40"
            >
              <SendIcon className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-1.5 text-center text-xs text-muted/50">
            Propulsé par Claude · Shift+Entrée pour nouvelle ligne
          </p>
        </div>
      </div>
    </div>
  )
}

function ChatMessage({ message }: { message: Message }) {
  const isUser = message.role === 'user'
  return (
    <div className={cn('flex gap-3', isUser && 'flex-row-reverse')}>
      <div
        className={cn(
          'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold',
          isUser ? 'bg-surface text-muted border border-border' : 'bg-accent text-background'
        )}
      >
        {isUser ? 'Vous' : 'AI'}
      </div>
      <div
        className={cn(
          'max-w-[80%] rounded-lg px-4 py-3 text-sm',
          isUser
            ? 'bg-accent/10 text-foreground'
            : 'bg-background text-foreground'
        )}
      >
        <MarkdownText text={message.content} />
      </div>
    </div>
  )
}

function MarkdownText({ text }: { text: string }) {
  if (!text) return null
  // Rendu minimal : gras, listes, code inline
  const lines = text.split('\n')
  return (
    <div className="space-y-1">
      {lines.map((line, i) => {
        if (line.startsWith('## ')) {
          return <p key={i} className="font-semibold text-foreground">{line.slice(3)}</p>
        }
        if (line.startsWith('# ')) {
          return <p key={i} className="font-bold text-foreground">{line.slice(2)}</p>
        }
        if (line.startsWith('- ') || line.startsWith('* ')) {
          return (
            <p key={i} className="flex gap-1.5">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
              <span>{applyInline(line.slice(2))}</span>
            </p>
          )
        }
        if (line.trim() === '') return <br key={i} />
        return <p key={i}>{applyInline(line)}</p>
      })}
    </div>
  )
}

function applyInline(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g)
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i} className="font-semibold text-foreground">{part.slice(2, -2)}</strong>
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return <code key={i} className="rounded bg-surface px-1 font-mono text-accent">{part.slice(1, -1)}</code>
    }
    return part
  })
}

function ThinkingDots() {
  return (
    <div className="flex gap-1">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted"
          style={{ animationDelay: `${i * 0.15}s` }}
        />
      ))}
    </div>
  )
}

function SendIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m22 2-7 20-4-9-9-4 20-7z" />
    </svg>
  )
}
