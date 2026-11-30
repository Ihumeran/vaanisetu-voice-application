// Developer key overrides live in sessionStorage only: they are for local testing,
// are sent per request, and the server ignores them in production.

const STORAGE_KEY = 'vaani-dev-keys'
const EMPTY: Record<string, string> = {}

let overrides: Record<string, string> = EMPTY
let loaded = false
const listeners = new Set<() => void>()

export function getOverrides() {
  if (!loaded && typeof window !== 'undefined') {
    loaded = true
    try {
      const stored = JSON.parse(window.sessionStorage.getItem(STORAGE_KEY) ?? '{}')
      if (stored && typeof stored === 'object' && Object.keys(stored).length) overrides = stored
    } catch {
      overrides = EMPTY
    }
  }
  return overrides
}

export const getServerOverrides = () => EMPTY

export function setOverrides(next: Record<string, string>) {
  const cleaned = Object.fromEntries(Object.entries(next).filter(([, value]) => value.trim()))
  overrides = Object.keys(cleaned).length ? cleaned : EMPTY
  loaded = true
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(overrides))
  } catch {
    // Storage can be blocked in embedded previews; the keys still apply until reload.
  }
  listeners.forEach((listener) => listener())
}

export function subscribeOverrides(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function keyHeaders(): Record<string, string> {
  const current = getOverrides()
  return Object.keys(current).length ? { 'x-vaani-keys': JSON.stringify(current) } : {}
}

async function send<T>(path: string, init: RequestInit): Promise<T | null> {
  try {
    const response = await fetch(path, init)
    if (!response.ok) return null
    return (await response.json()) as T
  } catch {
    return null
  }
}

export const getJson = <T>(path: string) => send<T>(path, { headers: keyHeaders() })

export const post = <T>(path: string, body: unknown) =>
  send<T>(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...keyHeaders() },
    body: JSON.stringify(body),
  })

export const postForm = <T>(path: string, form: FormData) =>
  send<T>(path, { method: 'POST', headers: keyHeaders(), body: form })
