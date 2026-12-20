import { useRef, useState } from 'react'
import { nowIso, useStore } from './store'
import type { MediaItem } from './types'
import { Btn, SearchInput, cx, mediaUrl, useToast } from './ui'

/** Uploads up to this size are stored in the browser; larger ones last for the session only. */
const PERSIST_LIMIT = 400 * 1024
const ACCEPT = ['image/png', 'image/jpeg', 'image/svg+xml', 'image/webp', 'image/gif']

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

/** Image field: shows the current image and opens the image library in place, with an upload button. */
export function ImageField({ label, value, onChange }: { label: string; value: string; onChange: (src: string) => void }) {
  const { state, commit } = useStore()
  const toast = useToast()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const items = state.media.filter((m) => {
    const q = query.trim().toLowerCase()
    return !q || m.name.toLowerCase().includes(q) || m.alt.toLowerCase().includes(q)
  })

  const upload = async (file: File | undefined) => {
    if (!file) return
    if (!ACCEPT.includes(file.type)) {
      toast('Only PNG, JPG, SVG, WebP and GIF images can be used.', 'error')
      return
    }
    const persist = file.size <= PERSIST_LIMIT
    const src = persist ? await readAsDataUrl(file) : URL.createObjectURL(file)
    const item: MediaItem = { id: `upload-${Date.now().toString(36)}`, name: file.name, src, type: file.type, size: file.size, alt: '', builtIn: false, sessionOnly: !persist, uploadedAt: nowIso() }
    commit((s) => ({ ...s, media: [item, ...s.media] }), { area: 'media', action: 'Uploaded', target: file.name })
    onChange(src)
    setOpen(false)
    toast(persist ? 'Image uploaded' : 'Image uploaded for this session (larger than 400 KB)', persist ? 'success' : 'info')
  }

  return (
    <div className="z-field">
      <span className="z-field__label">{label}</span>
      <div className="z-imagefield">
        <span className="z-thumb z-thumb--lg">{value ? <img src={mediaUrl(value)} alt="" /> : <span className="z-muted z-small">No image</span>}</span>
        <div className="z-imagefield__actions">
          <Btn size="sm" icon="image" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
            {open ? 'Close' : value ? 'Change image' : 'Choose image'}
          </Btn>
          <Btn size="sm" icon="upload" onClick={() => input.current?.click()}>
            Upload
          </Btn>
          {value && (
            <Btn size="sm" variant="ghost" onClick={() => onChange('')}>
              Remove
            </Btn>
          )}
          <input ref={input} type="file" accept={ACCEPT.join(',')} hidden onChange={(e) => void upload(e.target.files?.[0]).finally(() => (e.target.value = ''))} />
        </div>
      </div>
      {open && (
        <div className="z-inlinepanel">
          <div className="z-inlinepanel__top">
            <SearchInput value={query} onChange={setQuery} placeholder="Search images" />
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
