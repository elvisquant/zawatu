import { useMemo, useState } from 'react'
import { ICON_NAMES, ICON_TAGS, ICONS } from './icons-data'

/** Renders any Feather icon by name. Unknown names render an empty square. */
export function ZIcon({ name, size = 20, strokeWidth = 2, className }: { name: string; size?: number; strokeWidth?: number; className?: string }) {
  return (
    <svg
      className={className ? `feather ${className}` : 'feather'}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      dangerouslySetInnerHTML={{ __html: ICONS[name] ?? ICONS.square! }}
    />
  )
}

/** Choose any of the 287 Feather icons. Opens in place, with a search box. */
export function IconPicker({ value, onChange, label = 'Icon', allowNone = false }: { value: string; onChange: (name: string) => void; label?: string; allowNone?: boolean }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return ICON_NAMES
    return ICON_NAMES.filter((n) => n.includes(q) || (ICON_TAGS[n] ?? '').includes(q))
  }, [query])

  return (
    <div className="z-field z-iconpick">
      <span className="z-field__label">{label}</span>
      <div className="z-iconpick__row">
        <span className="z-iconpick__current" aria-hidden="true">
          {value ? <ZIcon name={value} size={20} /> : <span className="z-muted z-small">—</span>}
        </span>
        <span className="z-iconpick__name">{value || 'No icon'}</span>
        <button type="button" className="z-btn z-btn--secondary z-btn--sm" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
          {open ? 'Close' : 'Change icon'}
        </button>
        {allowNone && value && (
          <button type="button" className="z-btn z-btn--ghost z-btn--sm" onClick={() => onChange('')}>
            Remove
          </button>
        )}
      </div>
      {open && (
        <div className="z-iconpick__panel">
          <label className="z-search">
            <ZIcon name="search" size={15} />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`Search ${ICON_NAMES.length} icons (e.g. chart, mail, cloud)`} aria-label="Search icons" autoFocus />
          </label>
          <p className="z-muted z-small">{results.length} icons</p>
          <div className="z-iconpick__grid" role="listbox" aria-label="Icons">
            {results.map((name) => (
              <button
                key={name}
                type="button"
                role="option"
                aria-selected={name === value}
                className={name === value ? 'z-iconpick__item is-active' : 'z-iconpick__item'}
                title={name}
                onClick={() => {
                  onChange(name)
                  setOpen(false)
                  setQuery('')
                }}
              >
                <ZIcon name={name} size={18} />
                <span>{name}</span>
              </button>
            ))}
            {results.length === 0 && <p className="z-muted z-small">No icon matches “{query}”.</p>}
          </div>
        </div>
      )}
    </div>
  )
}
