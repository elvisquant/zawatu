import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

interface SearchState {
  open: boolean
  setOpen: (open: boolean) => void
}

const SearchContext = createContext<SearchState>({ open: false, setOpen: () => {} })

const isTyping = (el: EventTarget | null) =>
  el instanceof HTMLElement && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName))

/** Holds the command palette state and its ⌘K / Ctrl+K / "/" shortcuts. */
export function SearchProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setOpen((value) => !value)
      } else if (event.key === '/' && !isTyping(event.target)) {
        event.preventDefault()
        setOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const value = useMemo(() => ({ open, setOpen }), [open])
  return <SearchContext.Provider value={value}>{children}</SearchContext.Provider>
}

export const useSearch = () => useContext(SearchContext)

/** Platform-specific shortcut label, resolved after hydration to avoid mismatches. */
export function useShortcutLabel() {
  const [label, setLabel] = useState('/')
  useEffect(() => {
    const mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)
    setLabel(mac ? '⌘K' : 'Ctrl K')
  }, [])
  return label
}
