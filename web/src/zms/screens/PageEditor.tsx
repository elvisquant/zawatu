import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { plain } from '../../components/ui'
import { ImageField } from '../MediaPicker'
import { BLOCK_META, PagePreview } from '../preview'
import { newBlock } from '../seed'
import { nowIso, useStore } from '../store'
import type { Block, BlockContent, BlockType, Lang, PageGroup, PageStatus, SitePage } from '../types'
import {
  Badge,
  Btn,
  Card,
  ConfirmModal,
  EmptyState,
  Icon,
  IconBtn,
  Input,
  LangTabs,
  Modal,
  PAGE_STATUS,
  PageHead,
  SaveBar,
  Segmented,
  Select,
  StatusPill,
  Tabs,
  TextArea,
  Toggle,
  cx,
  relativeTime,
  siteUrl,
  slugify,
  useDraft,
  useTitle,
  useToast,
} from '../ui'
import { missingFrench } from './Pages'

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
  const navigate = useNavigate()
  const saved = state.pages.find((p) => p.id === id)
  const { draft, setDraft, dirty, discard } = useDraft<SitePage>(saved)
  const [lang, setLang] = useState<Lang>('en')
  const [tab, setTab] = useState<'content' | 'settings'>('content')
  const [selected, setSelected] = useState<string | null>(saved?.sections[0]?.id ?? null)
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop')
  const [adding, setAdding] = useState(false)
  const [removing, setRemoving] = useState<Block | null>(null)
  const [deletingPage, setDeletingPage] = useState(false)
  const [slugInput, setSlugInput] = useState(saved?.path.replace(/\/$/, '') ?? '')
  useTitle(saved ? `Edit · ${saved.title.en}` : 'Page not found')

  const save = (status?: PageStatus) => {
    if (!draft) return
    const path = draft.builtIn ? draft.path : slugify(slugInput) ? `${slugify(slugInput)}/` : draft.path
    if (state.pages.some((p) => p.id !== draft.id && p.path === path)) {
      toast('Another page already uses this URL.', 'error')
      setTab('settings')
      return
    }
    const next: SitePage = { ...draft, path, status: status ?? draft.status, updatedAt: nowIso() }
    const published = status === 'published'
    commit((s) => ({ ...s, pages: s.pages.map((p) => (p.id === next.id ? next : p)) }), {
      area: 'pages',
      action: published ? 'Published page' : 'Saved page',
      target: next.title.en,
      link: `/zms/pages/${next.id}/`,
    })
    setSlugInput(path.replace(/\/$/, ''))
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
        <EmptyState icon="file" title="This page does not exist" text="It may have been deleted, or the link is wrong." action={<Btn to="/zms/pages/">Back to pages</Btn>} />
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
    setBlocks((bs) => {
      const i = selected ? bs.findIndex((b) => b.id === selected) : -1
      return i < 0 ? [...bs, block] : [...bs.slice(0, i + 1), block, ...bs.slice(i + 1)]
    })
    setSelected(block.id)
    setAdding(false)
  }

  const url = `zawatu.com/${lang === 'fr' ? 'fr/' : ''}${draft.path}`
  const missing = missingFrench(draft)

  return (
    <div className="z-page z-page--editor">
      <PageHead
        back={{ to: '/zms/pages/', label: 'Pages' }}
        title={
          <span className="z-titleline">
            {draft.title[lang] || draft.title.en || 'Untitled page'}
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
            {draft.builtIn && saved.status === 'published' && (
              <Btn variant="ghost" icon="external-link" href={siteUrl((lang === 'fr' ? 'fr/' : '') + draft.path)}>
                View live
              </Btn>
            )}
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
          {tab === 'content' && (
            <Segmented
              label="Preview size"
              value={device}
              onChange={setDevice}
              options={[
                ['desktop', <Icon key="d" name="monitor" size={15} />],
                ['mobile', <Icon key="m" name="smartphone" size={15} />],
              ]}
            />
          )}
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
                  <li key={b.id} className={cx('z-block', open && 'is-open', !b.visible && 'is-hidden')}>
                    <div className="z-block__head">
                      <button type="button" className="z-block__select" onClick={() => setSelected(open ? null : b.id)} aria-expanded={open}>
                        <span className="z-block__icon" aria-hidden="true">
                          <Icon name={BLOCK_META[b.type].icon} size={15} />
                        </span>
                        <span className="z-block__text">
                          <strong>
                            {i + 1}. {BLOCK_META[b.type].label}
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
                        <IconBtn icon="trash-2" tone="danger" label="Delete section" onClick={() => setRemoving(b)} size={15} />
                      </div>
                    </div>
                    {open && <BlockForm block={b} lang={lang} setField={setField} setBlock={setBlock} />}
                  </li>
                )
              })}
            </ol>
            <button type="button" className="z-addblock" onClick={() => setAdding(true)}>
              <Icon name="plus" size={16} />
              Add a section{selected ? ' below the open one' : ''}
            </button>
          </div>
          <div className="z-editor__preview">
            <div className="z-editor__head">
              <h2 className="z-card__title">Preview</h2>
              <span className="z-muted z-small">Click a section to edit it</span>
            </div>
            <PagePreview page={draft} lang={lang} selected={selected} onSelect={setSelected} device={device} />
          </div>
        </div>
      ) : (
        <div className="z-grid z-grid--settings">
          <Card title="General">
            <div className="z-form">
              <Input label={`Page title (${lang.toUpperCase()})`} value={draft.title[lang]} onChange={(e) => patch((p) => ({ ...p, title: { ...p.title, [lang]: e.target.value } }))} />
              <div className="z-field">
                <label className="z-field__label" htmlFor="pe-slug">
                  URL
                </label>
                <span className="z-prefix">
                  <span>zawatu.com/</span>
                  <input id="pe-slug" className="z-input" value={draft.builtIn ? draft.path : slugInput} disabled={draft.builtIn} onChange={(e) => setSlugInput(e.target.value)} placeholder="page-url" />
                </span>
                <p className="z-field__hint">{draft.builtIn ? 'Built-in pages keep their URL so existing links keep working.' : `Saved as zawatu.com/${slugify(slugInput) || '…'}/`}</p>
              </div>
              <div className="z-form__row">
                <Select
                  label="Status"
                  value={draft.status}
                  onChange={(e) => patch((p) => ({ ...p, status: e.target.value as PageStatus }))}
                  options={[
                    ['published', 'Published'],
                    ['draft', 'Draft'],
                    ['hidden', 'Hidden'],
                  ]}
                />
                <Select label="Group" value={draft.group} onChange={(e) => patch((p) => ({ ...p, group: e.target.value as PageGroup }))} options={(['Main', 'Expertise', 'ZAF', 'Legal', 'Custom'] as const).map((g) => [g, g])} />
              </div>
              <Toggle checked={draft.showInNav} onChange={(v) => patch((p) => ({ ...p, showInNav: v }))} label="Show in the header menu" desc="Arrange the menu itself in Navigation." />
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
          <Card title={draft.builtIn ? 'Visibility' : 'Delete page'} className="z-card--danger">
            {draft.builtIn ? (
              <div className="z-dangerrow">
                <p className="z-muted z-small">Built-in pages cannot be deleted. Hiding removes the page from the site without losing its content.</p>
                <Btn icon={draft.status === 'hidden' ? 'eye' : 'eye-off'} onClick={() => patch((p) => ({ ...p, status: p.status === 'hidden' ? 'draft' : 'hidden' }))}>
                  {draft.status === 'hidden' ? 'Unhide page' : 'Hide page'}
                </Btn>
              </div>
            ) : (
              <div className="z-dangerrow">
                <p className="z-muted z-small">Removes this page and all its sections from the workspace.</p>
                <Btn variant="danger" icon="trash-2" onClick={() => setDeletingPage(true)}>
                  Delete page
                </Btn>
              </div>
            )}
          </Card>
        </div>
      )}

      <SaveBar dirty={dirty} onDiscard={discard} onSave={() => save()} />

      {adding && (
        <Modal title="Add a section" desc="Choose the kind of section. You can edit everything afterwards." onClose={() => setAdding(false)} wide>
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
        </Modal>
      )}
      {removing && (
        <ConfirmModal
          title={`Delete this ${BLOCK_META[removing.type].label.toLowerCase()} section?`}
          text="The section is removed from both languages. Save the page to keep the change; Discard brings it back."
          onConfirm={() => {
            setBlocks((bs) => bs.filter((b) => b.id !== removing.id))
            if (selected === removing.id) setSelected(null)
          }}
          onClose={() => setRemoving(null)}
        />
      )}
      {deletingPage && (
        <ConfirmModal
          title={`Delete “${draft.title.en}”?`}
          text="The page and its sections will be removed from this workspace. This cannot be undone."
          onConfirm={() => {
            commit((s) => ({ ...s, pages: s.pages.filter((p) => p.id !== draft.id) }), { area: 'pages', action: 'Deleted page', target: draft.title.en })
            toast(`Deleted “${draft.title.en}”`)
            navigate('/zms/pages/')
          }}
          onClose={() => setDeletingPage(false)}
        />
      )}
    </div>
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

  const items = (b: Block, fn: (list: { en: BlockContent['items']; fr: BlockContent['items'] }) => { en: BlockContent['items']; fr: BlockContent['items'] }) => {
    const length = Math.max(b.content.en.items.length, b.content.fr.items.length)
    const pad = (list: BlockContent['items']) => Array.from({ length }, (_, i) => list[i] ?? { title: '', text: '' })
    const next = fn({ en: pad(b.content.en.items), fr: pad(b.content.fr.items) })
    return { ...b, content: { en: { ...b.content.en, items: next.en }, fr: { ...b.content.fr, items: next.fr } } }
  }
  const editItem = (i: number, key: 'title' | 'text', value: string) =>
    setBlock(block.id, (b) => items(b, (l) => ({ ...l, [lang]: l[lang].map((it, j) => (j === i ? { ...it, [key]: value } : it)) })))
  const moveItem = (i: number, dir: -1 | 1) =>
    setBlock(block.id, (b) =>
      items(b, (l) => {
        const swap = (list: BlockContent['items']) => {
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
  const addItem = () => setBlock(block.id, (b) => items(b, (l) => ({ en: [...l.en, { title: '', text: '' }], fr: [...l.fr, { title: '', text: '' }] })))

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
          <Input label="Button link" value={c.ctaLink} onChange={(e) => setField(block.id, 'ctaLink', e.target.value, true)} placeholder="contact/ or https://…" hint="Same link in both languages." />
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
            <span className="z-muted z-small">Adding or removing a card applies to both languages.</span>
          </div>
          {c.items.map((item, i) => (
            <div key={i} className="z-item">
              <span className="z-item__num">{String(i + 1).padStart(2, '0')}</span>
              <div className="z-item__fields">
                <input className="z-input" value={item.title} onChange={(e) => editItem(i, 'title', e.target.value)} placeholder="Card title" aria-label={`Card ${i + 1} title`} />
                <textarea className="z-input z-textarea" rows={2} value={item.text} onChange={(e) => editItem(i, 'text', e.target.value)} placeholder="Card text (optional)" aria-label={`Card ${i + 1} text`} />
              </div>
              <div className="z-item__tools">
                <IconBtn icon="arrow-up" label="Move card up" onClick={() => moveItem(i, -1)} disabled={i === 0} size={14} />
                <IconBtn icon="arrow-down" label="Move card down" onClick={() => moveItem(i, 1)} disabled={i === c.items.length - 1} size={14} />
                <IconBtn icon="trash-2" tone="danger" label="Remove card" onClick={() => removeItem(i)} size={14} />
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
