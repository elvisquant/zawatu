import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { seedState, uid } from './seed'
import type { Activity, ZmsState } from './types'

/**
 * Client-side content store. Everything is kept in localStorage until the
 * backend exists; the API below (commit/log/reset/import) is what a real
 * data layer will replace.
 */
const KEY = 'zms:data:v1'
const MAX_ACTIVITY = 60

type LogEntry = Omit<Activity, 'id' | 'at'>

interface StoreValue {
  state: ZmsState
  /** Applies an immutable update and optionally records it in the activity feed. */
  commit: (update: (s: ZmsState) => ZmsState, log?: LogEntry) => void
  reset: () => void
  importState: (json: string) => void
  exportState: () => string
  storageError: boolean
}

const StoreContext = createContext<StoreValue | null>(null)

function load(): ZmsState {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as ZmsState
      if (parsed && parsed.version === 1 && Array.isArray(parsed.pages)) return parsed
    }
  } catch {
    /* unreadable data falls back to the seed */
  }
  return seedState()
}

function persistable(state: ZmsState): ZmsState {
  // Session-only uploads point at blob: URLs that do not survive a reload.
  return { ...state, media: state.media.filter((m) => !m.sessionOnly) }
}

export function ZmsStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ZmsState>(load)
  const [storageError, setStorageError] = useState(false)
  const first = useRef(true)

  useEffect(() => {
    if (first.current) {
      first.current = false
      if (localStorage.getItem(KEY)) return
    }
    try {
      localStorage.setItem(KEY, JSON.stringify(persistable(state)))
      setStorageError(false)
    } catch {
      setStorageError(true)
    }
  }, [state])

  const commit = useCallback((update: (s: ZmsState) => ZmsState, log?: LogEntry) => {
    setState((prev) => {
      const next = update(prev)
      if (!log) return next
      const entry: Activity = { ...log, id: uid('act'), at: new Date().toISOString() }
      return { ...next, activity: [entry, ...next.activity].slice(0, MAX_ACTIVITY) }
    })
  }, [])

  const reset = useCallback(() => {
    localStorage.removeItem(KEY)
    setState(seedState())
  }, [])

  const importState = useCallback((json: string) => {
    const parsed = JSON.parse(json) as ZmsState
    if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.pages) || !Array.isArray(parsed.articles)) throw new Error('This file is not a ZMS export.')
    setState({ ...parsed, activity: [{ id: uid('act'), at: new Date().toISOString(), area: 'system', action: 'Imported data', target: 'From a ZMS export file' }, ...parsed.activity] })
  }, [])

  const exportState = useCallback(() => JSON.stringify(persistable(state), null, 2), [state])

  const value = useMemo(() => ({ state, commit, reset, importState, exportState, storageError }), [state, commit, reset, importState, exportState, storageError])
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore(): StoreValue {
  const value = useContext(StoreContext)
  if (!value) throw new Error('useStore must be used inside ZmsStoreProvider')
  return value
}

/** Replaces the item with the same key, or appends it. */
export function upsert<T>(list: T[], item: T, key: (x: T) => string): T[] {
  const id = key(item)
  return list.some((x) => key(x) === id) ? list.map((x) => (key(x) === id ? item : x)) : [...list, item]
}

export const nowIso = () => new Date().toISOString()
