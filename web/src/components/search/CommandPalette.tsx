import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { useNavigate } from 'react-router'
import { useLang, useLocalePath, useT } from '../../i18n/lang'
import { BookIcon, LayersIcon, SearchIcon } from '../Icons'
import { cx } from '../ui'
import { useSearch } from './SearchContext'
import { buildIndex, search, type SearchEntry, type SearchGroup } from './searchIndex'

const ORDER: SearchGroup[] = ['pages', 'library', 'headings', 'dossier', 'journal']

export function CommandPalette() {
  const { open, setOpen } = useSearch()
  if (!open) return null
  return <Palette onClose={() => setOpen(false)} />
}

function Palette({ onClose }: { onClose: () => void }) {
  const t = useT()
  const lang = useLang()
  const path = useLocalePath()
  const navigate = useNavigate()
  const listId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)

  const index = useMemo(() => buildIndex(lang, t), [lang, t])
  const results = useMemo(() => {
    const found = search(index, query)
    return ORDER.flatMap((g) => found.filter((e) => e.group === g))
  }, [index, query])

  useEffect(() => setActive(0), [query])

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    inputRef.current?.focus()
    document.body.classList.add('is-locked')
    return () => {
      document.body.classList.remove('is-locked')
      previous?.focus?.()
    }
  }, [])

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [active])

  const go = (entry: SearchEntry | undefined) => {
    if (!entry) return
    onClose()
    navigate(path(entry.to))
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((i) => Math.min(i + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      go(results[active])
    } else if (e.key === 'Escape') {
      e.preventDefault()
      onClose()
    } else if (e.key === 'Tab') {
      e.preventDefault()
    }
  }

  const groupLabel: Record<SearchGroup, string> = {
    pages: t.search.pages,
    library: t.search.library,
    headings: t.search.headings,
    dossier: t.search.dossier,
    journal: t.search.journal,
  }

  let lastGroup: SearchGroup | null = null

  return (
    <div className="palette" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="palette__dialog" role="dialog" aria-modal="true" aria-label={t.search.label}>
        <div className="palette__field">
          <SearchIcon size={18} />
          <input
            ref={inputRef}
            className="palette__input"
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={results.length ? `${listId}-${active}` : undefined}
            aria-autocomplete="list"
            placeholder={t.search.placeholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            autoComplete="off"
            spellCheck={false}
          />
          <kbd className="palette__esc">Esc</kbd>
        </div>
        <div ref={listRef} className="palette__results" id={listId} role="listbox" aria-label={t.search.label}>
          {results.length === 0 && (
            <p className="palette__empty">
              {t.search.empty} “{query}”
            </p>
          )}
          {results.map((entry, i) => {
            const header = entry.group !== lastGroup ? groupLabel[entry.group] : null
            lastGroup = entry.group
            return (
              <div key={`${entry.group}-${entry.to}-${i}`}>
                {header && (
                  <p className="palette__group" aria-hidden="true">
                    {header}
                  </p>
                )}
                <div
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={i === active}
                  data-index={i}
                  className={cx('palette__option', i === active && 'is-active')}
                  onMouseMove={() => setActive(i)}
                  onClick={() => go(entry)}
                >
                  <span className="palette__icon" aria-hidden="true">
                    {entry.group === 'library' || entry.group === 'headings' ? <BookIcon size={16} /> : <LayersIcon size={16} />}
                  </span>
                  <span className="palette__text">
                    <span className="palette__title">{entry.title}</span>
                    <span className="palette__meta">{entry.meta}</span>
                  </span>
                  <span className="palette__enter" aria-hidden="true">
                    ↵
                  </span>
                </div>
              </div>
            )
          })}
        </div>
        <div className="palette__footer" aria-hidden="true">
          <span>
            <kbd>↑</kbd>
            <kbd>↓</kbd> {t.search.navigate}
          </span>
          <span>
            <kbd>↵</kbd> {t.search.open}
          </span>
          <span>
            <kbd>Esc</kbd> {t.search.close}
          </span>
        </div>
      </div>
    </div>
  )
}
