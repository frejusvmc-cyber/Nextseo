import { redirect } from 'next/navigation'

// Redirection vers le dashboard ou le login
export default function HomePage() {
  redirect('/chat')
}
