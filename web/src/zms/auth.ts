import { useEffect, useState } from 'react'
import { SITE } from '../content/site'

/**
 * Design-preview sign-in. There is no backend yet, so the check happens in the
 * browser and protects nothing: anyone can read these values in the page's
 * JavaScript, and all edits stay in the visitor's own browser. Replace this
 * module with a real authentication call when the backend is built.
 */
export const DEMO_ACCOUNT = { email: 'admin@zawatu.com', password: 'zawatu-2026' }

export interface Session {
  email: string
  name: string
  signedInAt: string
  expiresAt: string
  remember: boolean
}

const KEY = 'zms:session'
const EVENT = 'zms:session'
const HOURS = { remember: 24 * 14, session: 8 }

function read(storage: Storage): Session | null {
  try {
    const raw = storage.getItem(KEY)
    if (!raw) return null
    const session = JSON.parse(raw) as Session
    return new Date(session.expiresAt).getTime() > Date.now() ? session : null
  } catch {
    return null
  }
}

export function getSession(): Session | null {
  if (typeof window === 'undefined') return null
  return read(localStorage) ?? read(sessionStorage)
}

export async function signIn(email: string, password: string, remember: boolean): Promise<Session> {
  // A short pause so the loading state is visible, as it will be with a real server.
  await new Promise((r) => setTimeout(r, 650))
  if (email.trim().toLowerCase() !== DEMO_ACCOUNT.email || password !== DEMO_ACCOUNT.password) {
    throw new Error('The email or password is incorrect.')
  }
  const now = Date.now()
  const session: Session = {
    email: DEMO_ACCOUNT.email,
    name: SITE.founder,
    signedInAt: new Date(now).toISOString(),
    expiresAt: new Date(now + (remember ? HOURS.remember : HOURS.session) * 3_600_000).toISOString(),
    remember,
  }
  ;(remember ? localStorage : sessionStorage).setItem(KEY, JSON.stringify(session))
  window.dispatchEvent(new Event(EVENT))
  return session
}

export function signOut() {
  localStorage.removeItem(KEY)
  sessionStorage.removeItem(KEY)
  window.dispatchEvent(new Event(EVENT))
}

export function useSession(): Session | null {
  const [session, setSession] = useState<Session | null>(getSession)
  useEffect(() => {
    const update = () => setSession(getSession())
    window.addEventListener(EVENT, update)
    window.addEventListener('storage', update)
    return () => {
      window.removeEventListener(EVENT, update)
      window.removeEventListener('storage', update)
    }
  }, [])
  return session
}
