import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useParams } from 'react-router'
import { plain } from '../../components/ui'
import { useAlert } from '../alert'
import { IconPicker } from '../icons'
import { ImageField } from '../MediaPicker'
import { BLOCK_META, PagePreview } from '../preview'
import { newBlock } from '../seed'
import { nowIso, useStore } from '../store'
import type { Block, BlockContent, BlockType, Lang, PageStatus, SitePage } from '../types'
import {
  Badge,
  Btn,
  Card,
  EmptyState,
  Icon,
  IconBtn,
  Input,
  LangTabs,
  PAGE_STATUS,
  PageHead,
  SaveBar,
  Segmented,
  Select,
  StatusPill,
  Tabs,
  TextArea,
  cx,
  relativeTime,
  siteUrl,
  useDraft,
  useTitle,
  useToast,
} from '../ui'

/** True when a visible block has English text but no French text. */
function missingFrench(page: SitePage): boolean {
  return page.sections.some((b) => b.visible && (['eyebrow', 'title', 'body'] as const).some((k) => b.content.en[k].trim() && !b.content.fr[k].trim()))
}

type TextKey = 'eyebrow' | 'title' | 'body' | 'caption' | 'name' | 'role'

const FIELDS: Record<BlockType, { text: [TextKey, string, number?][]; buttons: 0 | 1 | 2; items?: boolean; image?: boolean }> = {
  hero: { text: [['eyebrow', 'Eyebrow'], ['title', 'Heading'], ['body', 'Introduction', 3]], buttons: 2 },
  text: { text: [['eyebrow', 'Eyebrow'], ['title', 'Heading'], ['body', 'Text', 6]], buttons: 1 },
  cards: { text: [['eyebrow', 'Eyebrow'], ['title', 'Heading'], ['body', 'Introduction', 3]], buttons: 1, items: true },
  cta: { text: [['title', 'Heading'], ['body', 'Text', 3]], buttons: 2 },
  image: { text: [['caption', 'Caption', 2]], buttons: 0, image: true },
  quote: { text: [['body', 'Quotation', 4], ['name', 'Name'], ['role', 'Role']], buttons: 0 },
}

const HINTS: Partial<Record<TextKey, string>> = {
  title: 'Wrap a phrase in *stars* to show it in sage, as on the site.',
  body: 'Leave an empty line to start a new paragraph.',
}

/** Remounts the editor per page so its local state starts fresh. */
export default function PageEditorRoute() {
  const { id } = useParams()
  return <PageEditor key={id} id={id} />
}

function PageEditor({ id }: { id?: string }) {
  const { state, commit } = useStore()
  const toast = useToast()
  const saved = state.pages.find((p) => p.id === id)
  const { draft, setDraft, dirty, discard } = useDraft<SitePage>(saved)
  const [lang, setLang] = useState<Lang>('en')
  const [tab, setTab] = useState<'content' | 'settings'>('content')
  const [selected, setSelected] = useState<string | null>(saved?.sections[0]?.id ?? null)
  const [preview, setPreview] = useState(false)
  const [adding, setAdding] = useState(false)
  const alert = useAlert()
  useTitle(saved ? `Edit · ${saved.title.en}` : 'Page not found')

  const save = (status?: PageStatus) => {
    if (!draft) return
    const next: SitePage = { ...draft, status: status ?? draft.status, updatedAt: nowIso() }
    const published = status === 'published'
    commit((s) => ({ ...s, pages: s.pages.map((p) => (p.id === next.id ? next : p)) }), {
      area: 'pages',
      action: published ? 'Published page' : 'Saved page',
      target: next.title.en,
      link: `/zms/pages/${next.id}/`,
    })
    toast(published ? `Published “${next.title.en}”` : 'Changes saved')
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault()
        save()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  })

  if (!saved || !draft) {
    return (
      <div className="z-page">
        <EmptyState icon="file" title="This page does not exist" text="The link may be wrong." action={<Btn to="/zms/pages/">Back to pages</Btn>} />
      </div>
    )
  }

  const patch = (fn: (p: SitePage) => SitePage) => setDraft((d) => (d ? fn(d) : d))
  const setBlocks = (fn: (blocks: Block[]) => Block[]) => patch((p) => ({ ...p, sections: fn(p.sections) }))
  const setBlock = (blockId: string, fn: (b: Block) => Block) => setBlocks((bs) => bs.map((b) => (b.id === blockId ? fn(b) : b)))
  const setField = (blockId: string, key: keyof BlockContent, value: string, shared = false) =>
    setBlock(blockId, (b) => ({
      ...b,
      content: shared ? { en: { ...b.content.en, [key]: value }, fr: { ...b.content.fr, [key]: value } } : { ...b.content, [lang]: { ...b.content[lang], [key]: value } },
    }))
  const move = (blockId: string, dir: -1 | 1) =>
    setBlocks((bs) => {
      const i = bs.findIndex((b) => b.id === blockId)
      const j = i + dir
      if (j < 0 || j >= bs.length) return bs
      const copy = [...bs]
      ;[copy[i], copy[j]] = [copy[j]!, copy[i]!]
      return copy
    })
  const duplicate = (block: Block) => {
    const copy: Block = { ...structuredClone(block), id: `${block.id}-copy-${Date.now().toString(36)}` }
    setBlocks((bs) => {
      const i = bs.findIndex((b) => b.id === block.id)
      return [...bs.slice(0, i + 1), copy, ...bs.slice(i + 1)]
    })
    setSelected(copy.id)
  }
  const addBlock = (type: BlockType) => {
    const block = newBlock(type)
    setBlocks((bs) => [...bs, block])
    setSelected(block.id)
    setAdding(false)
    void alert.success(`${BLOCK_META[type].label} section added`, 'Edit it, then save the page.')
  }

  const url = `zawatu.com/${lang === 'fr' ? 'fr/' : ''}${draft.path}`
  const missing = missingFrench(draft)

  return (
    <div className="z-page z-page--editor">
      <PageHead
        title={
          <span className="z-titleline">
            {draft.title[lang] || draft.title.en}
            <StatusPill map={PAGE_STATUS} value={draft.status} />
            {dirty && <Badge tone="amber" dot={false}>Unsaved</Badge>}
          </span>
        }
        desc={
          <>
            <span className="z-mono">/{draft.path}</span> · Last saved {relativeTime(saved.updatedAt)}
          </>
        }
        actions={
          <>
            {saved.status === 'published' && (
              <Btn variant="ghost" icon="external-link" href={siteUrl((lang === 'fr' ? 'fr/' : '') + draft.path)}>
                View live
              </Btn>
            )}
            <Btn icon="eye" onClick={() => setPreview(true)}>
              Preview
            </Btn>
            <Btn icon="save" onClick={() => save()} disabled={!dirty}>
              Save
            </Btn>
            <Btn variant="primary" icon="check" onClick={() => save('published')} disabled={!dirty && draft.status === 'published'}>
              {draft.status === 'published' ? (dirty ? 'Publish changes' : 'Published') : 'Publish'}
            </Btn>
          </>
        }
      />

      <div className="z-editorbar">
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            ['content', 'Content'],
            ['settings', 'Page settings'],
          ]}
        />
        <div className="z-editorbar__right">
          <LangTabs value={lang} onChange={setLang} missing={{ fr: missing }} />
        </div>
      </div>

      {tab === 'content' ? (
        <div className="z-editor">
          <div className="z-editor__sections">
            <div className="z-editor__head">
              <h2 className="z-card__title">Sections</h2>
              <span className="z-muted z-small">{draft.sections.length} on this page</span>
            </div>
            <ol className="z-blocks">
              {draft.sections.map((b, i) => {
                const c = b.content[lang]
                const summary = plain(c.title || c.body || c.caption || c.items[0]?.title || '') || 'Empty section'
                const open = selected === b.id
                return (
                  <li key={b.id} id={`block-${b.id}`} className={cx('z-block', open && 'is-open', !b.visible && 'is-hidden')}>
                    <div className="z-block__head">
                      <button type="button" className="z-block__select" onClick={() => setSelected(open ? null : b.id)} aria-expanded={open}>
                        <span className="z-block__icon" aria-hidden="true">
                          <Icon name={BLOCK_META[b.type].icon} size={15} />
                        </span>
                        <span className="z-block__text">
                          <strong>
                            {BLOCK_META[b.type].label}
                            {!b.visible && <em> · hidden</em>}
                          </strong>
                          <small>{summary}</small>
                        </span>
                        <Icon name={open ? 'chevron-up' : 'chevron-down'} size={15} />
                      </button>
                      <div className="z-block__tools">
                        <IconBtn icon={b.visible ? 'eye' : 'eye-off'} label={b.visible ? 'Hide section' : 'Show section'} onClick={() => setBlock(b.id, (x) => ({ ...x, visible: !x.visible }))} size={15} />
                        <IconBtn icon="arrow-up" label="Move up" onClick={() => move(b.id, -1)} disabled={i === 0} size={15} />
                        <IconBtn icon="arrow-down" label="Move down" onClick={() => move(b.id, 1)} disabled={i === draft.sections.length - 1} size={15} />
                        <IconBtn icon="copy" label="Duplicate section" onClick={() => duplicate(b)} size={15} />
                        <IconBtn icon="trash-2" tone="danger" label="Delete section" onClick={async () => {
                          if (await alert.confirm({ title: `Delete this ${BLOCK_META[b.type].label.toLowerCase()} section?`, text: 'It is removed in both languages. Save the page to keep the change.', confirmText: 'Yes, delete', danger: true })) {
                            setBlocks((bs) => bs.filter((x) => x.id !== b.id))
                            if (selected === b.id) setSelected(null)
                            void alert.success('Section removed', 'Save the page to keep this change.')
                          }
                        }} size={15} />
                      </div>
                    </div>
                    {open && <BlockForm block={b} lang={lang} setField={setField} setBlock={setBlock} />}
                  </li>
                )
              })}
            </ol>
            {adding ? (
              <div className="z-inlinepanel">
                <div className="z-inlinepanel__top">
                  <strong>Add a section</strong>
                  <IconBtn icon="x" label="Close" onClick={() => setAdding(false)} />
                </div>
                <div className="z-blockpicker">
                  {(Object.keys(BLOCK_META) as BlockType[]).map((type) => (
                    <button key={type} type="button" className="z-blockpicker__item" onClick={() => addBlock(type)}>
                      <span className={`z-blockpicker__art z-blockpicker__art--${type}`} aria-hidden="true">
                        <i />
                        <i />
                        <i />
                      </span>
                      <strong>
                        <Icon name={BLOCK_META[type].icon} size={15} />
                        {BLOCK_META[type].label}
                      </strong>
                      <small>{BLOCK_META[type].desc}</small>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <button type="button" className="z-addblock" onClick={() => setAdding(true)}>
                <Icon name="plus" size={16} />
                Add a section
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="z-grid z-grid--settings">
          <Card title="General">
            <div className="z-form">
              <Input label={`Page title (${lang.toUpperCase()})`} value={draft.title[lang]} onChange={(e) => patch((p) => ({ ...p, title: { ...p.title, [lang]: e.target.value } }))} />
              <Input label="URL" value={url} disabled hint="Page addresses stay fixed so existing links keep working." />
              <Select
                label="Status"
                value={draft.status}
                onChange={(e) => patch((p) => ({ ...p, status: e.target.value as PageStatus }))}
                options={[
                  ['published', 'Published'],
                  ['draft', 'Draft'],
                  ['hidden', 'Hidden'],
                ]}
                hint="Hidden pages keep their content but are taken off the site."
              />
            </div>
          </Card>
          <Card title="Search and sharing" desc={`What search engines and link previews show (${lang.toUpperCase()}).`}>
            <div className="z-form">
              <Input label="SEO title" counter={60} value={draft.seo.title[lang]} onChange={(e) => patch((p) => ({ ...p, seo: { ...p.seo, title: { ...p.seo.title, [lang]: e.target.value } } }))} />
              <TextArea label="Meta description" counter={160} rows={3} value={draft.seo.description[lang]} onChange={(e) => patch((p) => ({ ...p, seo: { ...p.seo, description: { ...p.seo.description, [lang]: e.target.value } } }))} />
              <div className="z-serp" aria-label="Search result preview">
                <span className="z-serp__url">{url}</span>
                <span className="z-serp__title">{(draft.seo.title[lang] || draft.title[lang] || 'Untitled').replace(/\s*—\s*Zawatu$/, '')} — Zawatu</span>
                <span className="z-serp__desc">{draft.seo.description[lang] || 'Add a meta description so search engines show a useful summary.'}</span>
              </div>
            </div>
          </Card>
        </div>
      )}

      <SaveBar dirty={dirty} onDiscard={discard} onSave={() => save()} />
      {preview && (
        <PreviewScreen
          page={draft}
          lang={lang}
          setLang={setLang}
          onClose={() => setPreview(false)}
          onEdit={(blockId) => {
            setPreview(false)
            setTab('content')
            setSelected(blockId)
            window.setTimeout(() => document.getElementById(`block-${blockId}`)?.scrollIntoView({ block: 'start', behavior: 'smooth' }), 60)
          }}
        />
      )}
    </div>
  )
}

/** Full-screen preview of the page. Clicking a section goes back to the editor with that section open. */
function PreviewScreen({ page, lang, setLang, onClose, onEdit }: { page: SitePage; lang: Lang; setLang: (l: Lang) => void; onClose: () => void; onEdit: (blockId: string) => void }) {
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop')
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])
  return createPortal(
    <div className="z-fullpreview" role="dialog" aria-modal="true" aria-label={`Preview of ${page.title.en}`}>
      <div className="z-fullpreview__bar">
        <Btn icon="arrow-left" onClick={onClose}>
          Back to editing
        </Btn>
        <strong className="z-fullpreview__title">Preview · {page.title[lang] || page.title.en}</strong>
        <span className="z-muted z-small z-fullpreview__hint">Click any section to edit it</span>
        <div className="z-fullpreview__tools">
          <LangTabs value={lang} onChange={setLang} />
          <Segmented
            label="Screen size"
            value={device}
            onChange={setDevice}
            options={[
              ['desktop', <Icon key="d" name="monitor" size={15} />],
              ['mobile', <Icon key="m" name="smartphone" size={15} />],
            ]}
          />
        </div>
      </div>
      <div className="z-fullpreview__stage">
        <PagePreview page={page} lang={lang} selected={null} onSelect={onEdit} device={device} full />
      </div>
    </div>,
    document.body,
  )
}

function BlockForm({
  block,
  lang,
  setField,
  setBlock,
}: {
  block: Block
  lang: Lang
  setField: (id: string, key: keyof BlockContent, value: string, shared?: boolean) => void
  setBlock: (id: string, fn: (b: Block) => Block) => void
}) {
  const spec = FIELDS[block.type]
  const c = block.content[lang]
  const other = block.content[lang === 'en' ? 'fr' : 'en']

  type Items = BlockContent['items']
  const items = (b: Block, fn: (list: { en: Items; fr: Items }) => { en: Items; fr: Items }) => {
    const length = Math.max(b.content.en.items.length, b.content.fr.items.length)
    const pad = (list: Items, ref: Items) => Array.from({ length }, (_, i) => list[i] ?? { title: '', text: '', icon: ref[i]?.icon ?? '' })
    const next = fn({ en: pad(b.content.en.items, b.content.fr.items), fr: pad(b.content.fr.items, b.content.en.items) })
    return { ...b, content: { en: { ...b.content.en, items: next.en }, fr: { ...b.content.fr, items: next.fr } } }
  }
  const editItem = (i: number, key: 'title' | 'text', value: string) =>
    setBlock(block.id, (b) => items(b, (l) => ({ ...l, [lang]: l[lang].map((it, j) => (j === i ? { ...it, [key]: value } : it)) })))
  // Icons are shared by both languages.
  const setItemIcon = (i: number, icon: string) =>
    setBlock(block.id, (b) => items(b, (l) => ({ en: l.en.map((it, j) => (j === i ? { ...it, icon } : it)), fr: l.fr.map((it, j) => (j === i ? { ...it, icon } : it)) })))
  const moveItem = (i: number, dir: -1 | 1) =>
    setBlock(block.id, (b) =>
      items(b, (l) => {
        const swap = (list: Items) => {
          const j = i + dir
          if (j < 0 || j >= list.length) return list
          const copy = [...list]
          ;[copy[i], copy[j]] = [copy[j]!, copy[i]!]
          return copy
        }
        return { en: swap(l.en), fr: swap(l.fr) }
      }),
    )
  const removeItem = (i: number) => setBlock(block.id, (b) => items(b, (l) => ({ en: l.en.filter((_, j) => j !== i), fr: l.fr.filter((_, j) => j !== i) })))
  const addItem = () => setBlock(block.id, (b) => items(b, (l) => ({ en: [...l.en, { title: '', text: '', icon: 'star' }], fr: [...l.fr, { title: '', text: '', icon: 'star' }] })))

  return (
    <div className="z-block__form">
      {spec.image && <ImageField label="Image" value={c.image} onChange={(src) => setField(block.id, 'image', src, true)} />}
      {spec.text.map(([key, label, rows]) => {
        const hint = other[key] && !c[key] ? `${lang === 'fr' ? 'English' : 'French'}: “${other[key].slice(0, 90)}${other[key].length > 90 ? '…' : ''}”` : HINTS[key]
        return rows ? (
          <TextArea key={key} label={label} rows={rows} value={c[key]} hint={hint} onChange={(e) => setField(block.id, key, e.target.value)} />
        ) : (
          <Input key={key} label={label} value={c[key]} hint={hint} onChange={(e) => setField(block.id, key, e.target.value)} />
        )
      })}
      {spec.buttons > 0 && (
        <div className="z-form__row">
          <Input label="Button label" value={c.ctaLabel} onChange={(e) => setField(block.id, 'ctaLabel', e.target.value)} placeholder="Optional" />
          <Input label="Button link" value={c.ctaLink} onChange={(e) => setField(block.id, 'ctaLink', e.target.value, true)} placeholder="contact/ or https://…" />
        </div>
      )}
      {spec.buttons > 1 && (
        <div className="z-form__row">
          <Input label="Second button label" value={c.cta2Label} onChange={(e) => setField(block.id, 'cta2Label', e.target.value)} placeholder="Optional" />
          <Input label="Second button link" value={c.cta2Link} onChange={(e) => setField(block.id, 'cta2Link', e.target.value, true)} placeholder="zaf/" />
        </div>
      )}
      {spec.items && (
        <div className="z-items">
          <div className="z-items__head">
            <span className="z-field__label">Cards</span>
            <span className="z-muted z-small">Icons and the number of cards are shared by both languages.</span>
          </div>
          {c.items.map((item, i) => (
            <div key={i} className="z-item">
              <div className="z-item__fields">
                <div className="z-item__top">
                  <span className="z-item__num">{String(i + 1).padStart(2, '0')}</span>
                  <input className="z-input" value={item.title} onChange={(e) => editItem(i, 'title', e.target.value)} placeholder="Card title" aria-label={`Card ${i + 1} title`} />
                  <div className="z-item__tools">
                    <IconBtn icon="arrow-up" label="Move card up" onClick={() => moveItem(i, -1)} disabled={i === 0} size={14} />
                    <IconBtn icon="arrow-down" label="Move card down" onClick={() => moveItem(i, 1)} disabled={i === c.items.length - 1} size={14} />
                    <IconBtn icon="trash-2" tone="danger" label="Remove card" onClick={() => removeItem(i)} size={14} />
                  </div>
                </div>
                <textarea className="z-input z-textarea" rows={2} value={item.text} onChange={(e) => editItem(i, 'text', e.target.value)} placeholder="Card text (optional)" aria-label={`Card ${i + 1} text`} />
                <IconPicker label="Card icon" value={item.icon ?? ''} onChange={(icon) => setItemIcon(i, icon)} allowNone />
              </div>
            </div>
          ))}
          <Btn size="sm" icon="plus" onClick={addItem}>
            Add card
          </Btn>
        </div>
      )}
    </div>
  )
}
