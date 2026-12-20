import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { drafted } from 'virtual:content-index'
import { nowIso, useStore } from '../store'
import type { Lang, Release, Status, ZBook, ZSection } from '../types'
import {
  Badge,
  Btn,
  Card,
  ConfirmModal,
  Drawer,
  EmptyState,
  IconBtn,
  Input,
  LangTabs,
  Modal,
  PageHead,
  Select,
  StatusPill,
  Tabs,
  TextArea,
  ZAF_STATUS,
  cx,
  formatDay,
  siteUrl,
  slugify,
  useTitle,
  useToast,
} from '../ui'

const STATUSES = Object.keys(ZAF_STATUS) as Status[]
const pad2 = (n: number) => String(n).padStart(2, '0')

export default function Zaf() {
  useTitle('ZAF library')
  const { state, commit } = useStore()
  const toast = useToast()
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') === 'releases' ? 'releases' : 'books'
  const sectionParam = params.get('section')
  const bookParam = params.get('book') ?? state.books.find((b) => b.sections.some((s) => s.id === sectionParam))?.slug
  const book = state.books.find((b) => b.slug === bookParam) ?? state.books[0]!
  const [filter, setFilter] = useState<'all' | Status>('all')
  const [editing, setEditing] = useState<{ book: ZBook; section: ZSection | null } | null>(null)
  const [editingBook, setEditingBook] = useState(false)
  const [release, setRelease] = useState<Release | 'new' | null>(null)

  // Deep links: ?section=ZAF-I-04 opens that section, ?new=1 starts a new one.
  useEffect(() => {
    if (sectionParam) {
      const s = book.sections.find((x) => x.id === sectionParam)
      if (s) setEditing({ book, section: s })
    } else if (params.get('new') === '1') setEditing({ book, section: null })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sectionParam, params.get('new')])

  const setParam = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(changes)) v == null ? next.delete(k) : next.set(k, v)
    setParams(next, { replace: true })
  }
  const closeEditor = () => {
    setEditing(null)
    setParam({ section: null, new: null })
  }

  const all = state.books.flatMap((b) => b.sections)
  const draftedCount = all.filter((s) => s.status !== 'planned').length
  const latest = [...state.releases].filter((r) => /^\d/.test(r.version)).sort((a, b) => b.date.localeCompare(a.date) || b.version.localeCompare(a.version, undefined, { numeric: true }))[0]
  const rows = book.sections.filter((s) => filter === 'all' || s.status === filter)

  const setStatus = (s: ZSection, status: Status) => {
    commit((st) => ({ ...st, books: st.books.map((b) => (b.slug === book.slug ? { ...b, sections: b.sections.map((x) => (x.id === s.id ? { ...x, status, updatedAt: nowIso() } : x)) } : b)) }), {
      area: 'zaf',
      action: `Marked ${ZAF_STATUS[status][0].toLowerCase()}`,
      target: `${s.id} · ${s.title.en}`,
      link: `/zms/zaf/?section=${s.id}`,
    })
    toast(`${s.id} is now “${ZAF_STATUS[status][0]}”`)
  }

  return (
    <div className="z-page">
      <PageHead
        eyebrow="Content"
        title="ZAF library"
        desc="The eight books of the Zawatu Architecture Framework: sections, statuses and the release history."
        actions={
          <>
            <Btn icon="tag" onClick={() => setRelease('new')}>
              New release
            </Btn>
            <Btn variant="primary" icon="plus" onClick={() => setEditing({ book, section: null })}>
              Add section
            </Btn>
          </>
        }
      />

      <div className="z-strip">
        <div>
          <span>Library version</span>
          <strong>{latest ? `v${latest.version}` : '—'}</strong>
        </div>
        <div>
          <span>Books</span>
          <strong>{state.books.length}</strong>
        </div>
        <div>
          <span>Sections drafted</span>
          <strong>
            {draftedCount}
            <small>/{all.length}</small>
          </strong>
        </div>
        <div>
          <span>In review</span>
          <strong>{all.filter((s) => s.status === 'review').length}</strong>
        </div>
        <div>
          <span>Accepted</span>
          <strong>{all.filter((s) => s.status === 'accepted').length}</strong>
        </div>
      </div>

      <Tabs
        value={tab}
        onChange={(v) => setParam({ tab: v === 'books' ? null : v })}
        tabs={[
          ['books', 'Books and sections'],
          ['releases', 'Releases', state.releases.length],
        ]}
      />

      {tab === 'books' ? (
        <div className="z-grid z-grid--books">
          <nav className="z-booklist" aria-label="Books">
            {state.books.map((b) => {
              const done = b.sections.filter((s) => s.status !== 'planned').length
              return (
                <button key={b.slug} type="button" className={cx('z-booklist__item', b.slug === book.slug && 'is-active')} onClick={() => setParam({ book: b.slug, section: null })} aria-current={b.slug === book.slug}>
                  <span className="z-booklist__roman">{b.roman}</span>
                  <span className="z-booklist__text">
                    <strong>{b.title.en}</strong>
                    <span className="z-bar" aria-hidden="true">
                      <span style={{ width: `${Math.max((done / b.sections.length) * 100, done ? 4 : 0)}%` }} />
                    </span>
                  </span>
                  <span className="z-booklist__count">
                    {done}/{b.sections.length}
                  </span>
                </button>
              )
            })}
          </nav>

          <Card
            pad={false}
            title={
              <span className="z-titleline">
                <span className="z-roman">{book.roman}</span>
                {book.title.en}
                <StatusPill map={ZAF_STATUS} value={book.status} />
              </span>
            }
            desc={book.summary.en}
            actions={
              <>
                <Btn size="sm" variant="ghost" icon="external-link" href={siteUrl(`zaf/books/${book.slug}/`)}>
                  View
                </Btn>
                <Btn size="sm" icon="edit-2" onClick={() => setEditingBook(true)}>
                  Edit book
                </Btn>
              </>
            }
          >
            <div className="z-toolbar">
              <div className="z-chips" role="group" aria-label="Filter by status">
                {(['all', 'draft', 'planned', 'review', 'accepted'] as const).map((f) => (
                  <button key={f} type="button" className={cx('z-filter', filter === f && 'is-active')} onClick={() => setFilter(f)} aria-pressed={filter === f}>
                    {f === 'all' ? 'All' : ZAF_STATUS[f][0]}
                    <span>{f === 'all' ? book.sections.length : book.sections.filter((s) => s.status === f).length}</span>
                  </button>
                ))}
              </div>
              <Btn size="sm" icon="plus" onClick={() => setEditing({ book, section: null })}>
                Add section
              </Btn>
            </div>
            {rows.length === 0 ? (
              <EmptyState icon="book" title="No sections with this status" />
            ) : (
              <div className="z-table-wrap">
                <table className="z-table">
                  <thead>
                    <tr>
                      <th scope="col">Section</th>
                      <th scope="col">Status</th>
                      <th scope="col" className="z-hide-md">
                        Version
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
                    {rows.map((s) => (
                      <tr key={s.id}>
                        <td>
                          <button type="button" className="z-cellink" onClick={() => setEditing({ book, section: s })}>
                            <span className="z-cellink__num">{pad2(s.number)}</span>
                            <span>
                              <strong>{s.title.en}</strong>
                              <small className="z-mono">{s.id}</small>
                            </span>
                          </button>
                        </td>
                        <td>
                          <span className="z-select z-select--status">
                            <select className="z-input" value={s.status} onChange={(e) => setStatus(s, e.target.value as Status)} aria-label={`Status of ${s.id}`}>
                              {STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {ZAF_STATUS[st][0]}
                                </option>
                              ))}
                            </select>
                            <i className={`z-dot z-dot--${ZAF_STATUS[s.status][1]}`} aria-hidden="true" />
                          </span>
                        </td>
                        <td className="z-hide-md z-mono z-small">{s.version}</td>
                        <td className="z-hide-sm z-muted z-small">{formatDay(s.updatedAt)}</td>
                        <td>
                          <div className="z-rowactions">
                            <IconBtn icon="edit-2" label={`Edit ${s.id}`} onClick={() => setEditing({ book, section: s })} />
                            {drafted[s.id] && <Btn variant="ghost" size="sm" icon="external-link" href={siteUrl(`zaf/books/${book.slug}/${s.slug}/`)} aria-label={`Read ${s.id} on the site`} title="Read on site" />}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      ) : (
        <Releases onEdit={setRelease} />
      )}

      {editing && <SectionDrawer key={editing.section?.id ?? 'new'} book={editing.book} section={editing.section} onClose={closeEditor} />}
      {editingBook && <BookDrawer book={book} onClose={() => setEditingBook(false)} />}
      {release && <ReleaseModal release={release === 'new' ? null : release} onClose={() => setRelease(null)} />}
    </div>
  )
}

function SectionDrawer({ book, section, onClose }: { book: ZBook; section: ZSection | null; onClose: () => void }) {
  const { state, commit } = useStore()
  const toast = useToast()
  const current = state.books.find((b) => b.slug === book.slug)!
  const nextNumber = Math.max(0, ...current.sections.map((s) => s.number)) + 1
  const [lang, setLang] = useState<Lang>('en')
  const [deleting, setDeleting] = useState(false)
  const [form, setForm] = useState<ZSection>(
    section ?? { id: `ZAF-${book.roman}-${pad2(nextNumber)}`, number: nextNumber, slug: '', title: { en: '', fr: '' }, status: 'planned', version: '0.0.0', updatedAt: nowIso() },
  )
  const [submitted, setSubmitted] = useState(false)
  const isNew = !section
  const builtIn = !!section && !!drafted[section.id]
  const idTaken = state.books.some((b) => b.sections.some((s) => s.id === form.id && s !== section))
  const error = !form.title.en.trim() ? 'The English title is required.' : idTaken ? 'Another section already uses this ID.' : ''

  const save = () => {
    setSubmitted(true)
    if (error) return
    const next: ZSection = { ...form, slug: form.slug || slugify(form.title.en), updatedAt: nowIso() }
    commit(
      (s) => ({
        ...s,
        books: s.books.map((b) =>
          b.slug !== book.slug ? b : { ...b, sections: (isNew ? [...b.sections, next] : b.sections.map((x) => (x.id === section!.id ? next : x))).sort((x, y) => x.number - y.number) },
        ),
      }),
      { area: 'zaf', action: isNew ? 'Added section' : 'Updated section', target: `${next.id} · ${next.title.en}`, link: `/zms/zaf/?section=${next.id}` },
    )
    toast(isNew ? `Added ${next.id}` : `Saved ${next.id}`)
    onClose()
  }

  return (
    <Drawer
      eyebrow={`Book ${book.roman} · ${book.title.en}`}
      title={isNew ? 'New section' : `${form.id}`}
      onClose={onClose}
      footer={
        <>
          {!isNew && !builtIn && (
            <Btn variant="danger" icon="trash-2" onClick={() => setDeleting(true)} className="z-mr-auto">
              Delete
            </Btn>
          )}
          <Btn onClick={onClose}>Cancel</Btn>
          <Btn variant="primary" icon="check" onClick={save}>
            {isNew ? 'Add section' : 'Save section'}
          </Btn>
        </>
      }
    >
      <div className="z-form">
        <LangTabs value={lang} onChange={setLang} missing={{ fr: !form.title.fr.trim() }} />
        <Input label={`Title (${lang.toUpperCase()})`} value={form.title[lang]} onChange={(e) => setForm({ ...form, title: { ...form.title, [lang]: e.target.value } })} error={submitted && lang === 'en' ? error : ''} />
        <div className="z-form__row">
          <Input label="Section ID" value={form.id} onChange={(e) => setForm({ ...form, id: e.target.value.toUpperCase() })} disabled={!isNew} className="z-input z-mono" />
          <Input label="Number" type="number" min={1} value={form.number} onChange={(e) => setForm({ ...form, number: Number(e.target.value) || 1 })} />
        </div>
        <div className="z-form__row">
          <Select label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Status })} options={STATUSES.map((s) => [s, ZAF_STATUS[s][0]])} />
          <Input label="Version" value={form.version} onChange={(e) => setForm({ ...form, version: e.target.value })} className="z-input z-mono" />
        </div>
        <Input label="URL slug" value={form.slug} onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })} placeholder={slugify(form.title.en) || 'from-the-title'} disabled={builtIn} hint={`zawatu.com/zaf/books/${book.slug}/${form.slug || slugify(form.title.en) || '…'}/`} />
        <div className="z-note">
          <strong>Status rules</strong>
          <p>Planned is an outline only. A working draft is open to change. Accepted needs a recorded decision with evidence, as described in the editorial governance.</p>
        </div>
        {builtIn && <p className="z-muted z-small">This section is published with a working draft. Its body text is edited in the repository for now; full-text editing arrives with the backend.</p>}
        {submitted && error && lang === 'fr' && <p className="z-field__error">{error}</p>}
      </div>
      {deleting && (
        <ConfirmModal
          title={`Delete ${form.id}?`}
          text="The section will be removed from this book."
          onConfirm={() => {
            commit((s) => ({ ...s, books: s.books.map((b) => (b.slug === book.slug ? { ...b, sections: b.sections.filter((x) => x.id !== section!.id) } : b)) }), { area: 'zaf', action: 'Deleted section', target: form.id })
            toast(`Deleted ${form.id}`)
            onClose()
          }}
          onClose={() => setDeleting(false)}
        />
      )}
    </Drawer>
  )
}

function BookDrawer({ book, onClose }: { book: ZBook; onClose: () => void }) {
  const { commit } = useStore()
  const toast = useToast()
  const [lang, setLang] = useState<Lang>('en')
  const [form, setForm] = useState(book)
  const save = () => {
    commit((s) => ({ ...s, books: s.books.map((b) => (b.slug === book.slug ? form : b)) }), { area: 'zaf', action: 'Updated book', target: `Book ${book.roman} · ${form.title.en}`, link: `/zms/zaf/?book=${book.slug}` })
    toast(`Saved Book ${book.roman}`)
    onClose()
  }
  return (
    <Drawer
      eyebrow="ZAF library"
      title={`Book ${book.roman}`}
      onClose={onClose}
      footer={
        <>
          <Btn onClick={onClose}>Cancel</Btn>
          <Btn variant="primary" icon="check" onClick={save}>
            Save book
          </Btn>
        </>
      }
    >
      <div className="z-form">
        <LangTabs value={lang} onChange={setLang} />
        <Input label={`Title (${lang.toUpperCase()})`} value={form.title[lang]} onChange={(e) => setForm({ ...form, title: { ...form.title, [lang]: e.target.value } })} />
        <TextArea label={`Summary (${lang.toUpperCase()})`} rows={4} value={form.summary[lang]} onChange={(e) => setForm({ ...form, summary: { ...form.summary, [lang]: e.target.value } })} />
        <Select label="Book status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Status })} options={STATUSES.map((s) => [s, ZAF_STATUS[s][0]])} />
      </div>
    </Drawer>
  )
}

function Releases({ onEdit }: { onEdit: (r: Release) => void }) {
  const { state, commit } = useStore()
  const toast = useToast()
  const [lang, setLang] = useState<Lang>('en')
  const [deleting, setDeleting] = useState<Release | null>(null)
  const list = [...state.releases].sort((a, b) => b.date.localeCompare(a.date))
  return (
    <Card title="Release history" desc="Shown on zawatu.com/zaf/changelog, newest first." actions={<LangTabs value={lang} onChange={setLang} />}>
      <ol className="z-releases">
        {list.map((r, i) => (
          <li key={r.id} className="z-release">
            <span className={cx('z-release__dot', i === 0 && 'is-latest')} aria-hidden="true" />
            <div className="z-release__head">
              <Badge tone={i === 0 ? 'green' : 'grey'} dot={false}>
                {/^\d/.test(r.version) ? `v${r.version}` : r.version}
              </Badge>
              <time className="z-muted z-small">{formatDay(r.date)}</time>
              <div className="z-rowactions z-ml-auto">
                <IconBtn icon="edit-2" label={`Edit ${r.version}`} onClick={() => onEdit(r)} />
                <IconBtn icon="trash-2" tone="danger" label={`Delete ${r.version}`} onClick={() => setDeleting(r)} />
              </div>
            </div>
            <p className={cx('z-release__text', !r.text[lang] && 'z-muted')}>{r.text[lang] || 'No text in this language yet.'}</p>
          </li>
        ))}
      </ol>
      {deleting && (
        <ConfirmModal
          title={`Delete release ${deleting.version}?`}
          text="It will be removed from the release history."
          onConfirm={() => {
            commit((s) => ({ ...s, releases: s.releases.filter((x) => x.id !== deleting.id) }), { area: 'zaf', action: 'Deleted release', target: deleting.version })
            toast('Release deleted')
          }}
          onClose={() => setDeleting(null)}
        />
      )}
    </Card>
  )
}

function bump(version: string | undefined): string {
  const m = /^(\d+)\.(\d+)\.(\d+)$/.exec(version ?? '')
  return m ? `${m[1]}.${Number(m[2]) + 1}.0` : '0.1.0'
}

function ReleaseModal({ release, onClose }: { release: Release | null; onClose: () => void }) {
  const { state, commit } = useStore()
  const toast = useToast()
  const latest = [...state.releases].filter((r) => /^\d/.test(r.version)).sort((a, b) => b.version.localeCompare(a.version, undefined, { numeric: true }))[0]
  const [form, setForm] = useState<Release>(release ?? { id: `rel-${Date.now().toString(36)}`, version: bump(latest?.version), date: new Date().toISOString().slice(0, 10), text: { en: '', fr: '' } })
  const [submitted, setSubmitted] = useState(false)
  const error = !form.version.trim() ? 'Enter a version.' : !form.text.en.trim() ? 'Describe the release in English.' : ''
  const save = () => {
    setSubmitted(true)
    if (error) return
    commit((s) => ({ ...s, releases: release ? s.releases.map((r) => (r.id === release.id ? form : r)) : [form, ...s.releases] }), {
      area: 'zaf',
      action: release ? 'Edited release' : 'Published release',
      target: `ZAF ${form.version}`,
      link: '/zms/zaf/?tab=releases',
    })
    toast(release ? 'Release updated' : `Release ${form.version} added`)
    onClose()
  }
  return (
    <Modal
      title={release ? `Edit release ${release.version}` : 'New release'}
      desc="Releases appear in the public release history."
      onClose={onClose}
      wide
      footer={
        <>
          <Btn onClick={onClose}>Cancel</Btn>
          <Btn variant="primary" icon="check" onClick={save}>
            {release ? 'Save release' : 'Add release'}
          </Btn>
        </>
      }
    >
      <div className="z-form">
        <div className="z-form__row">
          <Input label="Version" value={form.version} onChange={(e) => setForm({ ...form, version: e.target.value })} className="z-input z-mono" error={submitted && !form.version.trim() ? 'Enter a version.' : ''} />
          <Input label="Date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
        </div>
        <TextArea label="Notes (English)" rows={4} value={form.text.en} onChange={(e) => setForm({ ...form, text: { ...form.text, en: e.target.value } })} hint={submitted && !form.text.en.trim() ? 'Describe the release in English.' : 'What changed, and what is not claimed.'} />
        <TextArea label="Notes (French)" rows={4} value={form.text.fr} onChange={(e) => setForm({ ...form, text: { ...form.text, fr: e.target.value } })} />
      </div>
    </Modal>
  )
}
