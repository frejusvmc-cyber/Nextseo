'use client'

import { SessionProvider } from 'next-auth/react'

/** Wrapper des providers client (session, state, etc.) */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      {children}
    </SessionProvider>
  )
}
