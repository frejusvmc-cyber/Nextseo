'use client'

import { SessionProvider } from 'next-auth/react'
import { ProjectProvider } from '@/contexts/project-context'

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <ProjectProvider>{children}</ProjectProvider>
    </SessionProvider>
  )
}
