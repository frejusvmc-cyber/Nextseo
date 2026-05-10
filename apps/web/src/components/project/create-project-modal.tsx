'use client'

import { useState } from 'react'
import { useProject } from '@/contexts/project-context'

interface CreateProjectModalProps {
  onClose: () => void
}

const BUSINESS_TYPES = [
  { value: 'generic', label: 'Générique' },
  { value: 'e-commerce', label: 'E-commerce' },
  { value: 'local', label: 'Local / PME' },
  { value: 'saas', label: 'SaaS' },
  { value: 'media', label: 'Media / Blog' },
  { value: 'cabinet', label: 'Cabinet / Pro' },
  { value: 'institutional', label: 'Institutionnel' },
]

export function CreateProjectModal({ onClose }: CreateProjectModalProps) {
  const { addProject } = useProject()
  const [form, setForm] = useState({
    name: '',
    siteUrl: '',
    businessType: 'generic',
    country: 'FR',
    language: 'fr',
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim() || !form.siteUrl.trim()) return
    addProject(form)
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-md rounded-xl border border-border bg-background p-6 shadow-2xl">
        <h2 className="text-lg font-medium text-foreground">Nouveau projet</h2>
        <p className="mt-1 text-sm text-muted">Ajoutez un site web à analyser.</p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <Field label="Nom du projet">
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="Mon site"
              className="input"
              required
              autoFocus
            />
          </Field>

          <Field label="URL du site">
            <input
              type="url"
              value={form.siteUrl}
              onChange={(e) => setForm((f) => ({ ...f, siteUrl: e.target.value }))}
              placeholder="https://exemple.fr"
              className="input"
              required
            />
          </Field>

          <Field label="Type de business">
            <select
              value={form.businessType}
              onChange={(e) => setForm((f) => ({ ...f, businessType: e.target.value }))}
              className="input"
            >
              {BUSINESS_TYPES.map((bt) => (
                <option key={bt.value} value={bt.value}>
                  {bt.label}
                </option>
              ))}
            </select>
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Pays">
              <select
                value={form.country}
                onChange={(e) => setForm((f) => ({ ...f, country: e.target.value }))}
                className="input"
              >
                <option value="FR">France</option>
                <option value="BE">Belgique</option>
                <option value="CH">Suisse</option>
                <option value="CA">Canada</option>
                <option value="US">États-Unis</option>
              </select>
            </Field>
            <Field label="Langue">
              <select
                value={form.language}
                onChange={(e) => setForm((f) => ({ ...f, language: e.target.value }))}
                className="input"
              >
                <option value="fr">Français</option>
                <option value="en">Anglais</option>
                <option value="es">Espagnol</option>
                <option value="de">Allemand</option>
              </select>
            </Field>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2 text-sm text-muted transition-colors hover:text-foreground"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-background transition-colors hover:bg-accent-hover"
            >
              Créer le projet
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1 block text-xs text-muted">{label}</label>
      {children}
    </div>
  )
}
