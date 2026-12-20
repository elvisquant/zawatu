import { useState } from 'react'
import { Link } from 'react-router'
import { useStore } from './store'
import { Btn, EmptyState, Modal, SearchInput, cx, mediaUrl } from './ui'

/** Chooses an image from the media library. */
export function MediaPicker({ value, onPick, onClose }: { value: string; onPick: (src: string) => void; onClose: () => void }) {
  const { state } = useStore()
  const [query, setQuery] = useState('')
  const [choice, setChoice] = useState(value)
  const items = state.media.filter((m) => {
    const q = query.trim().toLowerCase()
    return !q || m.name.toLowerCase().includes(q) || m.alt.toLowerCase().includes(q)
  })
  return (
    <Modal
      title="Choose an image"
      desc="Images from the media library."
      onClose={onClose}
      wide
      footer={
        <>
          <Link to="/zms/media/?upload=1" className="z-btn z-btn--ghost z-mr-auto" onClick={onClose}>
            Upload in Media
          </Link>
          <Btn onClick={onClose}>Cancel</Btn>
          <Btn
            variant="primary"
            icon="check"
            disabled={!choice}
            onClick={() => {
              onPick(choice)
              onClose()
            }}
          >
            Use image
          </Btn>
        </>
      }
    >
      <SearchInput value={query} onChange={setQuery} placeholder="Search images" />
      {items.length === 0 ? (
        <EmptyState icon="image" title="No images match" />
      ) : (
        <div className="z-picker">
          {items.map((m) => (
            <button key={m.id} type="button" className={cx('z-picker__item', choice === m.src && 'is-active')} onClick={() => setChoice(m.src)} onDoubleClick={() => (onPick(m.src), onClose())} aria-pressed={choice === m.src}>
              <span className="z-thumb">
                <img src={mediaUrl(m.src)} alt="" loading="lazy" />
              </span>
              <span className="z-picker__name">{m.name}</span>
            </button>
          ))}
        </div>
      )}
    </Modal>
  )
}

/** Thumbnail with a button that opens the picker. */
export function ImageField({ label, value, onChange }: { label: string; value: string; onChange: (src: string) => void }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="z-field">
      <span className="z-field__label">{label}</span>
      <div className="z-imagefield">
        <span className="z-thumb z-thumb--lg">{value ? <img src={mediaUrl(value)} alt="" /> : <span className="z-muted z-small">No image</span>}</span>
        <div className="z-imagefield__actions">
          <Btn size="sm" icon="image" onClick={() => setOpen(true)}>
            {value ? 'Change image' : 'Choose image'}
          </Btn>
          {value && (
            <Btn size="sm" variant="ghost" onClick={() => onChange('')}>
              Remove
            </Btn>
          )}
          {value && <span className="z-muted z-small z-break">{value.startsWith('data:') ? 'Uploaded image' : value}</span>}
        </div>
      </div>
      {open && <MediaPicker value={value} onPick={onChange} onClose={() => setOpen(false)} />}
    </div>
  )
}
