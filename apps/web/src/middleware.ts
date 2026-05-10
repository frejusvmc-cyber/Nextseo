export { auth as middleware } from '@/lib/auth'

/** Routes protegees : tout sauf login, callback et assets statiques */
export const config = {
  matcher: [
    '/((?!login|callback|api/auth|_next/static|_next/image|favicon.ico).*)',
  ],
}
