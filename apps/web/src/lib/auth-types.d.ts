import 'next-auth'

/** Extension des types NextAuth pour inclure les tokens Google */
declare module 'next-auth' {
  interface Session {
    accessToken: string
    refreshToken: string
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    accessToken?: string
    refreshToken?: string
    expiresAt?: number
  }
}
