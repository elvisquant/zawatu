import { useEffect, useRef, useState, type DragEvent } from 'react'
import { useSearchParams } from 'react-router'
import { nowIso, useStore } from '../store'
import type { MediaItem } from '../types'
import { Badge, Btn, Card, ConfirmModal, EmptyState, Icon, Input, PageHead, SearchInput, Segmented, cx, formatBytes, formatDay, mediaUrl, useTitle, useToast } from '../ui'

/** Uploads up to this size are stored in the browser; larger ones last for the session only. */
const PERSIST_LIMIT = 400 * 1024
const ACCEPT = ['image/png', 'image/jpeg', 'image/svg+xml', 'image/webp', 'image/gif']

type Kind = 'all' | 'svg' | 'png' | 'jpg'

const kindOf = (m: MediaItem): Kind => (m.type.includes('svg') ? 'svg' : m.type.includes('png') ? 'png' : 'jpg')

export default function Media() {
  useTitle('Media')
  const { state, commit } = useStore()
  const toast = useToast()
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [kind, setKind] = useState<Kind>('all')
  const [dragging, setDragging] = useState(false)
  const [pulse, setPulse] = useState(params.get('upload') === '1')
  const fileInput = useRef<HTMLInputElement>(null)
  const selectedId = params.get('file')
  const selected = state.media.find((m) => m.id === selectedId) ?? null

  useEffect(() => {
    if (!pulse) return
    const t = window.setTimeout(() => setPulse(false), 2400)
    return () => window.clearTimeout(t)
  }, [pulse])

  const select = (m: MediaItem | null) => setParams(m ? { file: m.id } : {}, { replace: true })

  const upload = async (files: FileList | File[]) => {
    const list = [...files]
    let added = 0
    for (const file of list) {
      if (!ACCEPT.includes(file.type)) {
        toast(`${file.name}: only PNG, JPG, SVG, WebP and GIF images`, 'error')
        continue
      }
      const persist = file.size <= PERSIST_LIMIT
      const src = persist ? await readAsDataUrl(file) : URL.createObjectURL(file)
      const item: MediaItem = { id: `upload-${Date.now().toString(36)}-${added}`, name: file.name, src, type: file.type, size: file.size, alt: '', builtIn: false, sessionOnly: !persist, uploadedAt: nowIso() }
      commit((s) => ({ ...s, media: [item, ...s.media] }), { area: 'media', action: 'Uploaded', target: file.name, link: `/zms/media/?file=${encodeURIComponent(item.id)}` })
      added++
      if (!persist) toast(`${file.name} is larger than 400 KB: kept for this session only`, 'info')
    }
    if (added) toast(added === 1 ? 'Image uploaded' : `${added} images uploaded`)
  }

  const onDrop = (e: DragEvent) => {
    e.preventDefault()
    setDragging(false)
    if (e.dataTransfer.files.length) void upload(e.dataTransfer.files)
  }

  const items = state.media.filter((m) => {
    if (kind !== 'all' && kindOf(m) !== kind) return false
    const q = query.trim().toLowerCase()
    return !q || m.name.toLowerCase().includes(q) || m.alt.toLowerCase().includes(q)
  })

  return (
    <div className="z-page">
      <PageHead
        eyebrow="Site"
        title="Media library"
        desc="Illustrations, journal covers and sharing images used across the site."
        actions={
          <Btn variant="primary" icon="upload" onClick={() => fileInput.current?.click()}>
            Upload
          </Btn>
        }
      />
      <input ref={fileInput} type="file" accept={ACCEPT.join(',')} multiple hidden onChange={(e) => e.target.files && (void upload(e.target.files), (e.target.value = ''))} />

      <div
        className={cx('z-dropzone', dragging && 'is-dragging', pulse && 'is-pulse')}
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
      >
        <span className="z-stat__icon" aria-hidden="true">
          <Icon name="upload" size={18} />
        </span>
        <p>
          <strong>Drop images here</strong> or{' '}
          <button type="button" className="z-linkbtn" onClick={() => fileInput.current?.click()}>
            browse your files
          </button>
          <br />
          <span className="z-muted z-small">PNG, JPG, SVG, WebP or GIF. Up to 400 KB is kept in this browser; larger files last for this session only.</span>
        </p>
      </div>

      <div className={cx('z-grid', selected && 'z-grid--media')}>
        <Card pad={false}>
          <div className="z-toolbar">
            <Segmented
              label="File type"
              value={kind}
              onChange={setKind}
              options={[
                ['all', `All (${state.media.length})`],
                ['svg', 'SVG'],
                ['png', 'PNG'],
                ['jpg', 'JPG'],
              ]}
            />
            <SearchInput value={query} onChange={setQuery} placeholder="Search media" />
          </div>
          {items.length === 0 ? (
            <EmptyState icon="image" title="No files match" />
          ) : (
            <div className="z-mediagrid">
              {items.map((m) => (
                <button key={m.id} type="button" className={cx('z-mediatile', selected?.id === m.id && 'is-active')} onClick={() => select(selected?.id === m.id ? null : m)} aria-pressed={selected?.id === m.id}>
                  <span className="z-thumb z-thumb--tile">
                    <img src={mediaUrl(m.src)} alt={m.alt} loading="lazy" />
                  </span>
                  <span className="z-mediatile__name">{m.name}</span>
                  <span className="z-mediatile__meta">
                    {kindOf(m).toUpperCase()}
                    {m.sessionOnly && ' · session only'}
                  </span>
                </button>
              ))}
            </div>
          )}
        </Card>
        {selected && <MediaDetails key={selected.id} item={selected} onClose={() => select(null)} />}
      </div>
    </div>
  )
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

function MediaDetails({ item, onClose }: { item: MediaItem; onClose: () => void }) {
  const { state, commit } = useStore()
  const toast = useToast()
  const [alt, setAlt] = useState(item.alt)
  const [name, setName] = useState(item.name)
  const [size, setSize] = useState(item.size)
  const [dims, setDims] = useState('')
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    if (size > 0) return
    let cancelled = false
    fetch(mediaUrl(item.src))
      .then((r) => r.blob())
      .then((b) => !cancelled && setSize(b.size))
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [item.src, size])

  const usedIn = [
    ...state.pages.filter((p) => p.sections.some((b) => b.content.en.image === item.src || b.content.fr.image === item.src)).map((p) => `Page · ${p.title.en}`),
    ...state.articles.filter((a) => a.cover === item.src).map((a) => `Article · ${a.title.en}`),
  ]
  const dirty = alt !== item.alt || name !== item.name
  const publicUrl = /^(data:|blob:)/.test(item.src) ? '' : new URL(mediaUrl(item.src), window.location.origin).href

  const save = () => {
    commit((s) => ({ ...s, media: s.media.map((m) => (m.id === item.id ? { ...m, alt, name: name.trim() || m.name } : m)) }), { area: 'media', action: 'Updated', target: name })
    toast('File details saved')
  }

  return (
    <Card
      className="z-mediadetail"
      title="File details"
      actions={
        <button type="button" className="z-iconbtn" onClick={onClose} aria-label="Close details">
          <Icon name="x" size={17} />
        </button>
      }
    >
      <span className="z-thumb z-thumb--detail">
        <img src={mediaUrl(item.src)} alt={item.alt} onLoad={(e) => setDims(`${e.currentTarget.naturalWidth} × ${e.currentTarget.naturalHeight}`)} />
      </span>
      <dl className="z-meta">
        <div>
          <dt>Type</dt>
          <dd>{item.type}</dd>
        </div>
        <div>
          <dt>Size</dt>
          <dd>{formatBytes(size)}</dd>
        </div>
        <div>
          <dt>Dimensions</dt>
          <dd>{dims || '—'}</dd>
        </div>
        <div>
          <dt>Added</dt>
          <dd>{formatDay(item.uploadedAt)}</dd>
        </div>
      </dl>
      {item.sessionOnly && (
        <p className="z-note z-note--warn">
          <Icon name="alert-triangle" size={14} /> Too large for browser storage: this file disappears when the page reloads. The backend will store it permanently.
        </p>
      )}
      <div className="z-form">
        <Input label="File name" value={name} onChange={(e) => setName(e.target.value)} disabled={item.builtIn} hint={item.builtIn ? 'Site files keep their name.' : undefined} />
        <Input label="Alternative text" value={alt} onChange={(e) => setAlt(e.target.value)} placeholder="Describe the image for screen readers" hint="Leave empty only for purely decorative images." />
        {publicUrl && (
          <div className="z-field">
            <span className="z-field__label">URL</span>
            <span className="z-copy">
              <code>{publicUrl}</code>
              <Btn
                size="sm"
                icon="copy"
                onClick={() => {
                  void navigator.clipboard?.writeText(publicUrl)
                  toast('URL copied')
                }}
                aria-label="Copy URL"
              />
            </span>
          </div>
        )}
        <div className="z-field">
          <span className="z-field__label">Used in</span>
          {usedIn.length ? (
            <ul className="z-usedin">
              {usedIn.map((u) => (
                <li key={u}>{u}</li>
              ))}
            </ul>
          ) : (
            <p className="z-muted z-small">Not used by pages or articles in this workspace.</p>
          )}
        </div>
        <div className="z-mediadetail__actions">
          {!item.builtIn && (
            <Btn variant="danger" icon="trash-2" onClick={() => setDeleting(true)}>
              Delete
            </Btn>
          )}
          {item.builtIn && <Badge dot={false}>Site file</Badge>}
          <Btn variant="primary" icon="check" disabled={!dirty} onClick={save} className="z-ml-auto">
            Save
          </Btn>
        </div>
      </div>
      {deleting && (
        <ConfirmModal
          title={`Delete ${item.name}?`}
          text={usedIn.length ? `It is used in ${usedIn.length} place(s); those will show no image.` : 'The file will be removed from the media library.'}
          onConfirm={() => {
            commit((s) => ({ ...s, media: s.media.filter((m) => m.id !== item.id) }), { area: 'media', action: 'Deleted', target: item.name })
            if (item.src.startsWith('blob:')) URL.revokeObjectURL(item.src)
            toast('File deleted')
            onClose()
          }}
          onClose={() => setDeleting(false)}
        />
      )}
    </Card>
  )
}
