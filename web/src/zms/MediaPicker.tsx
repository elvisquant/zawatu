import { useState } from 'react'
import { Link } from 'react-router'
import { useStore } from './store'
import { Btn, SearchInput, cx, mediaUrl } from './ui'

/** Image field: shows the current image and opens the media library in place to choose another. */
export function ImageField({ label, value, onChange }: { label: string; value: string; onChange: (src: string) => void }) {
  const { state } = useStore()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const items = state.media.filter((m) => {
    const q = query.trim().toLowerCase()
    return !q || m.name.toLowerCase().includes(q) || m.alt.toLowerCase().includes(q)
  })
  return (
    <div className="z-field">
      <span className="z-field__label">{label}</span>
      <div className="z-imagefield">
        <span className="z-thumb z-thumb--lg">{value ? <img src={mediaUrl(value)} alt="" /> : <span className="z-muted z-small">No image</span>}</span>
        <div className="z-imagefield__actions">
          <Btn size="sm" icon="image" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
            {open ? 'Close' : value ? 'Change image' : 'Choose image'}
          </Btn>
          {value && (
            <Btn size="sm" variant="ghost" onClick={() => onChange('')}>
              Remove
            </Btn>
          )}
        </div>
      </div>
      {open && (
        <div className="z-inlinepanel">
          <div className="z-inlinepanel__top">
            <SearchInput value={query} onChange={setQuery} placeholder="Search images" />
            <Link to="/zms/media/" className="z-linkbtn z-small">
              Upload in Media
            </Link>
          </div>
          <div className="z-picker">
            {items.map((m) => (
              <button
                key={m.id}
                type="button"
                className={cx('z-picker__item', value === m.src && 'is-active')}
                aria-pressed={value === m.src}
                onClick={() => {
                  onChange(m.src)
                  setOpen(false)
                }}
              >
                <span className="z-thumb">
                  <img src={mediaUrl(m.src)} alt="" loading="lazy" />
                </span>
                <span className="z-picker__name">{m.name}</span>
              </button>
            ))}
            {items.length === 0 && <p className="z-muted z-small">No image matches.</p>}
          </div>
        </div>
      )}
    </div>
  )
}
