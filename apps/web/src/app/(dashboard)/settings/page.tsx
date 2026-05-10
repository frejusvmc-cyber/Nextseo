'use client'

import { useState, useEffect } from 'react'
import { useProject, type Project } from '@/contexts/project-context'

const BUSINESS_TYPES = [
  { value: 'e-commerce', label: 'E-commerce' },
  { value: 'local', label: 'Business local' },
  { value: 'saas', label: 'SaaS / Logiciel' },
  { value: 'media', label: 'Média / Blog' },
  { value: 'cabinet', label: 'Cabinet / Conseil' },
  { value: 'institutional', label: 'Institutionnel' },
  { value: 'generic', label: 'Générique' },
]

const LANGUAGES = [
  { value: 'fr', label: 'Français' },
  { value: 'en', label: 'English' },
  { value: 'es', label: 'Español' },
  { value: 'de', label: 'Deutsch' },
  { value: 'it', label: 'Italiano' },
  { value: 'pt', label: 'Português' },
]

export default function SettingsPage() {
  const { activeProject, addProject, removeProject, projects, setActiveProject } = useProject()

  const [form, setForm] = useState({
    name: '',
    siteUrl: '',
    businessType: 'generic',
    country: '',
    language: 'fr',
    gscProperty: '',
  })
  const [saved, setSaved] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  useEffect(() => {
    if (activeProject) {
      setForm({
        name: activeProject.name,
        siteUrl: activeProject.siteUrl,
        businessType: activeProject.businessType,
        country: activeProject.country,
        language: activeProject.language,
        gscProperty: activeProject.gscProperty ?? '',
      })
    }
  }, [activeProject?.id])

  function set(key: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }))
    setSaved(false)
  }

  function save() {
    if (!activeProject) return
    const stored = localStorage.getItem('nextseo_projects')
    if (!stored) return
    const all: Project[] = JSON.parse(stored)
    const updated = all.map((p) =>
      p.id === activeProject.id
        ? { ...p, ...form, gscProperty: form.gscProperty || undefined }
        : p
    )
    localStorage.setItem('nextseo_projects', JSON.stringify(updated))
    setActiveProject({ ...activeProject, ...form, gscProperty: form.gscProperty || undefined })
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  function deleteProject() {
    if (!activeProject) return
    removeProject(activeProject.id)
    setConfirmDelete(false)
  }

  if (!activeProject) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-medium text-foreground">Paramètres</h1>
          <p className="text-sm text-muted mt-1">Configuration du projet actif</p>
        </div>
        <div className="bg-accent/10 border border-accent/30 rounded-xl p-6 text-sm text-accent">
          Aucun projet sélectionné. Créez un projet via le sélecteur en haut de page.
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-medium text-foreground">Paramètres</h1>
        <p className="text-sm text-muted mt-1">Configuration du projet : {activeProject.name}</p>
      </div>

      {/* Project info */}
      <div className="bg-white/5 border border-white/10 rounded-xl p-6 space-y-5">
        <h2 className="text-base font-medium text-foreground">Informations du projet</h2>

        <div className="space-y-1">
          <label className="text-xs text-muted uppercase tracking-wide">Nom du projet *</label>
          <input
            value={form.name}
            onChange={(e) => set('name', e.target.value)}
            className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:border-accent"
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs text-muted uppercase tracking-wide">URL du site *</label>
          <input
            value={form.siteUrl}
            onChange={(e) => set('siteUrl', e.target.value)}
            placeholder="https://exemple.com"
            className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:border-accent"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs text-muted uppercase tracking-wide">Type de site</label>
            <select
              value={form.businessType}
              onChange={(e) => set('businessType', e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:border-accent"
            >
              {BUSINESS_TYPES.map((b) => <option key={b.value} value={b.value}>{b.label}</option>)}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-xs text-muted uppercase tracking-wide">Langue principale</label>
            <select
              value={form.language}
              onChange={(e) => set('language', e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:border-accent"
            >
              {LANGUAGES.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
            </select>
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs text-muted uppercase tracking-wide">Pays cible</label>
          <input
            value={form.country}
            onChange={(e) => set('country', e.target.value)}
            placeholder="ex : France, Belgique, Suisse…"
            className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted focus:outline-none focus:border-accent"
          />
        </div>
      </div>

      {/* Integrations */}
      <div className="bg-white/5 border border-white/10 rounded-xl p-6 space-y-5">
        <h2 className="text-base font-medium text-foreground">Intégrations Google</h2>

        <div className="space-y-1">
          <label className="text-xs text-muted uppercase tracking-wide">Propriété Google Search Console</label>
          <input
            value={form.gscProperty}
            onChange={(e) => set('gscProperty', e.target.value)}
            placeholder="sc-domain:exemple.com ou https://exemple.com/"
            className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted focus:outline-none focus:border-accent"
          />
          <p className="text-xs text-muted pt-1">
            Permet d'associer ce projet à votre propriété GSC pour les données de trafic réel.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'Google Analytics 4', status: 'Non connecté' },
            { label: 'Google Business Profile', status: 'Non connecté' },
          ].map((svc) => (
            <div key={svc.label} className="flex items-center justify-between p-3 bg-black/30 rounded-lg border border-white/5">
              <div>
                <p className="text-sm text-foreground">{svc.label}</p>
                <p className="text-xs text-muted">{svc.status}</p>
              </div>
              <button className="text-xs text-accent hover:text-accent/80 transition-colors border border-accent/30 px-2 py-1 rounded">
                Connecter
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Save */}
      <div className="flex items-center gap-4">
        <button
          onClick={save}
          disabled={!form.name.trim() || !form.siteUrl.trim()}
          className="px-6 py-2.5 bg-accent text-black text-sm font-medium rounded-lg hover:bg-accent/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Enregistrer les modifications
        </button>
        {saved && <span className="text-sm text-green-400">Modifications enregistrées</span>}
      </div>

      {/* Danger zone */}
      <div className="bg-white/5 border border-red-500/20 rounded-xl p-6">
        <h2 className="text-base font-medium text-red-400 mb-2">Zone dangereuse</h2>
        <p className="text-sm text-muted mb-4">
          Supprimer ce projet effacera toutes ses données locales (irréversible).
        </p>

        {!confirmDelete ? (
          <button
            onClick={() => setConfirmDelete(true)}
            disabled={projects.length <= 1}
            className="px-4 py-2 border border-red-500/40 text-red-400 text-sm rounded-lg hover:bg-red-500/10 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Supprimer ce projet
          </button>
        ) : (
          <div className="flex items-center gap-3">
            <span className="text-sm text-red-400">Confirmer la suppression de "{activeProject.name}" ?</span>
            <button
              onClick={deleteProject}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm rounded-lg transition-colors"
            >
              Confirmer
            </button>
            <button
              onClick={() => setConfirmDelete(false)}
              className="px-4 py-2 bg-white/10 hover:bg-white/15 text-foreground text-sm rounded-lg transition-colors"
            >
              Annuler
            </button>
          </div>
        )}
        {projects.length <= 1 && (
          <p className="text-xs text-muted mt-2">Vous devez avoir au moins un projet.</p>
        )}
      </div>
    </div>
  )
}
