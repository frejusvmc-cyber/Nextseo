'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'

export interface Project {
  id: string
  name: string
  siteUrl: string
  businessType: string
  country: string
  language: string
  gscProperty?: string
  createdAt: string
}

interface ProjectContextValue {
  projects: Project[]
  activeProject: Project | null
  setActiveProject: (project: Project | null) => void
  addProject: (data: Omit<Project, 'id' | 'createdAt'>) => Project
  removeProject: (id: string) => void
  loading: boolean
}

const ProjectContext = createContext<ProjectContextValue | null>(null)

export function ProjectProvider({ children }: { children: ReactNode }) {
  const [projects, setProjects] = useState<Project[]>([])
  const [activeProject, setActiveProjectState] = useState<Project | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const stored = localStorage.getItem('nextseo_projects')
    const activeId = localStorage.getItem('nextseo_active_project')
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as Project[]
        setProjects(parsed)
        if (activeId) {
          const found = parsed.find((p) => p.id === activeId) ?? parsed[0] ?? null
          setActiveProjectState(found)
        } else {
          setActiveProjectState(parsed[0] ?? null)
        }
      } catch {
        // ignore corrupted storage
      }
    }
    setLoading(false)
  }, [])

  const setActiveProject = (project: Project | null) => {
    setActiveProjectState(project)
    if (project) {
      localStorage.setItem('nextseo_active_project', project.id)
    } else {
      localStorage.removeItem('nextseo_active_project')
    }
  }

  const addProject = (data: Omit<Project, 'id' | 'createdAt'>): Project => {
    const project: Project = {
      ...data,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    }
    const updated = [...projects, project]
    setProjects(updated)
    localStorage.setItem('nextseo_projects', JSON.stringify(updated))
    setActiveProject(project)
    return project
  }

  const removeProject = (id: string) => {
    const updated = projects.filter((p) => p.id !== id)
    setProjects(updated)
    localStorage.setItem('nextseo_projects', JSON.stringify(updated))
    if (activeProject?.id === id) {
      setActiveProject(updated[0] ?? null)
    }
  }

  return (
    <ProjectContext.Provider
      value={{ projects, activeProject, setActiveProject, addProject, removeProject, loading }}
    >
      {children}
    </ProjectContext.Provider>
  )
}

export function useProject() {
  const ctx = useContext(ProjectContext)
  if (!ctx) throw new Error('useProject must be used within ProjectProvider')
  return ctx
}
