import { useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { emptyContent, newBlock } from '../seed'
import { nowIso, useStore } from '../store'
import type { BlockType, PageGroup, PageStatus, SitePage } from '../types'
import {
  Badge,
  Btn,
  Card,
  ConfirmModal,
  EmptyState,
  IconBtn,
  Icon,
  Input,
  Modal,
  PAGE_STATUS,
  PageHead,
  SearchInput,
  Select,
  StatusPill,
  Tabs,
  cx,
  relativeTime,
  siteUrl,
  slugify,
  useTitle,
  useToast,
} from '../ui'

const GROUPS: PageGroup[] = ['Main', 'Expertise', 'ZAF', 'Legal', 'Custom']

function uniqueId(base: string, pages: SitePage[]): string {
  let id = base || 'page'
  for (let n = 2; pages.some((p) => p.id === id); n++) id = `${base}-${n}`
  return id
}

/** True when a visible block has English text but no French text. */
export function missingFrench(page: SitePage): boolean {
  return page.sections.some((b) => b.visible && (['eyebrow', 'title', 'body'] as const).some((k) => b.content.en[k].trim() && !b.content.fr[k].trim()))
}

export default function Pages() {
  useTitle('Pages')
  const { state, commit } = useStore()
  const toast = useToast()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [tab, setTab] = useState<'all' | PageStatus>('all')
  const [query, setQuery] = useState('')
  const [group, setGroup] = useState('all')
  const [deleting, setDeleting] = useState<SitePage | null>(null)
  const creating = params.get('new') === '1'

  const counts = useMemo(() => {
    const c = { all: state.pages.length, published: 0, draft: 0, hidden: 0 }
    for (const p of state.pages) c[p.status]++
    return c
  }, [state.pages])

  const rows = state.pages.filter((p) => {
    if (tab !== 'all' && p.status !== tab) return false
    if (group !== 'all' && p.group !== group) return false
    const q = query.trim().toLowerCase()
    return !q || p.title.en.toLowerCase().includes(q) || p.title.fr.toLowerCase().includes(q) || p.path.includes(q)
  })

  const duplicate = (page: SitePage) => {
    let path = `${page.path.replace(/\/$/, '') || 'home'}-copy/`
    let n = 2
    while (state.pages.some((p) => p.path === path)) path = `${page.path.replace(/\/$/, '') || 'home'}-copy-${n++}/`
    const copy: SitePage = {
      ...structuredClone(page),
      id: uniqueId(slugify(path), state.pages),
      path,
      group: 'Custom',
      builtIn: false,
      status: 'draft',
      title: { en: `${page.title.en} (copy)`, fr: `${page.title.fr} (copie)` },
      updatedAt: nowIso(),
    }
    commit((s) => ({ ...s, pages: [...s.pages, copy] }), { area: 'pages', action: 'Duplicated page', target: copy.title.en, link: `/zms/pages/${copy.id}/` })
    toast(`Created “${copy.title.en}” as a draft`)
  }

  const remove = (page: SitePage) => {
    commit((s) => ({ ...s, pages: s.pages.filter((p) => p.id !== page.id) }), { area: 'pages', action: 'Deleted page', target: page.title.en })
    toast(`Deleted “${page.title.en}”`)
  }

  const closeNew = () => {
    params.delete('new')
    setParams(params, { replace: true })
  }

  return (
    <div className="z-page">
      <PageHead
        eyebrow="Content"
        title="Pages"
        desc="Every standalone page of zawatu.com. Open a page to edit its sections, in English and French."
        actions={
          <Btn variant="primary" icon="plus" onClick={() => setParams({ new: '1' })}>
            New page
          </Btn>
        }
      />

      <div className="z-grid z-grid--aside">
        <Card pad={false}>
          <div className="z-toolbar">
            <Tabs
              value={tab}
              onChange={setTab}
              tabs={[
                ['all', 'All', counts.all],
                ['published', 'Published', counts.published],
                ['draft', 'Drafts', counts.draft],
                ['hidden', 'Hidden', counts.hidden],
              ]}
            />
            <div className="z-toolbar__right">
              <SearchInput value={query} onChange={setQuery} placeholder="Search pages" />
              <span className="z-select z-select--inline">
                <select className="z-input" value={group} onChange={(e) => setGroup(e.target.value)} aria-label="Filter by group">
                  <option value="all">All groups</option>
                  {GROUPS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
                <Icon name="chevron-down" size={15} />
              </span>
            </div>
          </div>

          {rows.length === 0 ? (
            <EmptyState icon="file" title="No pages match" text="Try another filter, or create a new page." action={<Btn icon="plus" onClick={() => setParams({ new: '1' })}>New page</Btn>} />
          ) : (
            <div className="z-table-wrap">
              <table className="z-table">
                <thead>
                  <tr>
                    <th scope="col">Page</th>
                    <th scope="col">Status</th>
                    <th scope="col" className="z-hide-md">
                      Sections
                    </th>
                    <th scope="col" className="z-hide-md">
                      Languages
                    </th>
                    <th scope="col" className="z-hide-sm">
                      Updated
                    </th>
                    <th scope="col">
                      <span className="z-sr">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <Link to={`/zms/pages/${p.id}/`} className="z-cellink">
                          <span className="z-cellink__icon" aria-hidden="true">
                            <Icon name={p.id === 'home' ? 'home' : 'file'} size={16} />
                          </span>
                          <span>
                            <strong>{p.title.en}</strong>
                            <small>
                              /{p.path} · {p.group}
                            </small>
                          </span>
                        </Link>
                      </td>
                      <td>
                        <StatusPill map={PAGE_STATUS} value={p.status} />
                      </td>
                      <td className="z-hide-md z-num">{p.sections.length}</td>
                      <td className="z-hide-md">
                        <span className="z-langs">
                          <span className="z-chip">EN</span>
                          <span className={cx('z-chip', missingFrench(p) && 'z-chip--warn')} title={missingFrench(p) ? 'Some French text is missing' : 'French complete'}>
                            FR
                          </span>
                        </span>
                      </td>
                      <td className="z-hide-sm z-muted z-small">{relativeTime(p.updatedAt)}</td>
                      <td>
                        <div className="z-rowactions">
                          <IconBtn icon="edit-2" label={`Edit ${p.title.en}`} onClick={() => navigate(`/zms/pages/${p.id}/`)} />
                          {p.builtIn && <Btn variant="ghost" size="sm" icon="external-link" href={siteUrl(p.path)} aria-label={`View ${p.title.en} on the site`} title="View on site" />}
                          <IconBtn icon="copy" label={`Duplicate ${p.title.en}`} onClick={() => duplicate(p)} />
                          {!p.builtIn && <IconBtn icon="trash-2" tone="danger" label={`Delete ${p.title.en}`} onClick={() => setDeleting(p)} />}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <div className="z-stack">
          <Card title="Managed in their own sections">
            <ul className="z-list">
              <li>
                <Link to="/zms/expertise/" className="z-list__row">
                  <Icon name="briefcase" size={16} />
                  <span className="z-list__title">Expertise detail pages</span>
                  <Badge dot={false}>{state.services.length}</Badge>
                </Link>
              </li>
              <li>
                <Link to="/zms/zaf/" className="z-list__row">
                  <Icon name="book" size={16} />
                  <span className="z-list__title">ZAF books and sections</span>
                  <Badge dot={false}>{state.books.reduce((n, b) => n + b.sections.length, 0)}</Badge>
                </Link>
              </li>
              <li>
                <Link to="/zms/journal/" className="z-list__row">
                  <Icon name="edit-2" size={16} />
                  <span className="z-list__title">Journal articles</span>
                  <Badge dot={false}>{state.articles.length}</Badge>
                </Link>
              </li>
            </ul>
          </Card>
          <Card title="How pages work">
            <ul className="z-tips">
              <li>Built-in pages can be edited or hidden. Pages you create can also be deleted.</li>
              <li>Each page is made of sections: hero, text, cards, call to action, image and quote.</li>
              <li>An amber FR chip means some French text is missing.</li>
            </ul>
          </Card>
        </div>
      </div>

      {creating && <NewPageModal onClose={closeNew} onCreated={(id) => navigate(`/zms/pages/${id}/`)} />}
      {deleting && <ConfirmModal title={`Delete “${deleting.title.en}”?`} text="The page and its sections will be removed from this workspace. This cannot be undone." onConfirm={() => remove(deleting)} onClose={() => setDeleting(null)} />}
    </div>
  )
}

const TEMPLATES: { id: string; label: string; desc: string; blocks: BlockType[] }[] = [
  { id: 'landing', label: 'Landing page', desc: 'Hero, cards and a call to action', blocks: ['hero', 'cards', 'cta'] },
  { id: 'text', label: 'Text page', desc: 'Hero followed by text sections', blocks: ['hero', 'text', 'text'] },
  { id: 'blank', label: 'Blank', desc: 'Only a hero to start from', blocks: ['hero'] },
]

function NewPageModal({ onClose, onCreated }: { onClose: () => void; onCreated: (id: string) => void }) {
  const { state, commit } = useStore()
  const toast = useToast()
  const [titleEn, setTitleEn] = useState('')
  const [titleFr, setTitleFr] = useState('')
  const [slug, setSlug] = useState('')
  const [slugTouched, setSlugTouched] = useState(false)
  const [group, setGroup] = useState<PageGroup>('Custom')
  const [template, setTemplate] = useState('landing')
  const [submitted, setSubmitted] = useState(false)

  const finalSlug = slugTouched ? slugify(slug) : slugify(titleEn)
  const path = finalSlug ? `${finalSlug}/` : ''
  const taken = state.pages.some((p) => p.path === path)
  const errors = { title: !titleEn.trim() ? 'Give the page a title.' : '', slug: !finalSlug ? 'The URL needs at least one letter or number.' : taken ? 'Another page already uses this URL.' : '' }

  const create = () => {
    setSubmitted(true)
    if (errors.title || errors.slug) return
    const blocks = TEMPLATES.find((t) => t.id === template)!.blocks.map((type) => newBlock(type))
    const hero = blocks[0]!
    hero.content.en = { ...hero.content.en, eyebrow: titleEn.trim(), title: titleEn.trim() }
    hero.content.fr = { ...hero.content.fr, eyebrow: (titleFr || titleEn).trim(), title: (titleFr || titleEn).trim() }
    if (!titleFr.trim()) for (const b of blocks.slice(1)) b.content.fr = emptyContent()
    const page: SitePage = {
      id: uniqueId(finalSlug, state.pages),
      path,
      group,
      builtIn: false,
      status: 'draft',
      title: { en: titleEn.trim(), fr: titleFr.trim() },
      seo: { title: { en: titleEn.trim(), fr: titleFr.trim() }, description: { en: '', fr: '' } },
      showInNav: false,
      sections: blocks,
      updatedAt: nowIso(),
    }
    commit((s) => ({ ...s, pages: [...s.pages, page] }), { area: 'pages', action: 'Created page', target: page.title.en, link: `/zms/pages/${page.id}/` })
    toast(`Created “${page.title.en}” as a draft`)
    onCreated(page.id)
  }

  return (
    <Modal
      title="New page"
      desc="The page starts as a draft. Nothing is published until you choose to."
      onClose={onClose}
      wide
      footer={
        <>
          <Btn onClick={onClose}>Cancel</Btn>
          <Btn variant="primary" icon="plus" onClick={create}>
            Create page
          </Btn>
        </>
      }
    >
      <form
        className="z-form"
        onSubmit={(e) => {
          e.preventDefault()
          create()
        }}
      >
        <div className="z-form__row">
          <Input label="Title (English)" value={titleEn} onChange={(e) => setTitleEn(e.target.value)} placeholder="e.g. Data readiness review" error={submitted ? errors.title : ''} />
          <Input label="Title (French)" hint="Optional. You can add it later." value={titleFr} onChange={(e) => setTitleFr(e.target.value)} placeholder="ex. Revue de préparation des données" />
        </div>
        <div className="z-form__row">
          <div className="z-field">
            <label className="z-field__label" htmlFor="np-slug">
              URL
            </label>
            <span className={cx('z-prefix', submitted && errors.slug && 'has-error')}>
              <span>zawatu.com/</span>
              <input
                id="np-slug"
                className="z-input"
                value={slugTouched ? slug : finalSlug}
                onChange={(e) => {
                  setSlugTouched(true)
                  setSlug(e.target.value)
                }}
                placeholder="page-url"
              />
            </span>
            {submitted && errors.slug ? <p className="z-field__error">{errors.slug}</p> : <p className="z-field__hint">French edition: zawatu.com/fr/{path}</p>}
          </div>
          <Select label="Group" value={group} onChange={(e) => setGroup(e.target.value as PageGroup)} options={GROUPS.map((g) => [g, g])} />
        </div>
        <fieldset className="z-choices">
          <legend className="z-field__label">Start from</legend>
          {TEMPLATES.map((t) => (
            <label key={t.id} className={cx('z-choice', template === t.id && 'is-active')}>
              <input type="radio" name="template" value={t.id} checked={template === t.id} onChange={() => setTemplate(t.id)} />
              <span className="z-choice__art" aria-hidden="true">
                {t.blocks.map((b, i) => (
                  <i key={i} className={`z-choice__blk z-choice__blk--${b}`} />
                ))}
              </span>
              <strong>{t.label}</strong>
              <small>{t.desc}</small>
            </label>
          ))}
        </fieldset>
        <button type="submit" hidden />
      </form>
    </Modal>
  )
}
