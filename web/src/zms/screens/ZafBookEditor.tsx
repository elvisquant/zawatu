import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { drafted } from 'virtual:content-index'
import { useAlert } from '../alert'
import { nowIso, useStore } from '../store'
import type { Lang, Status, ZBook, ZSection } from '../types'
import { Btn, Card, ConfirmButton, EmptyState, IconBtn, Input, LangTabs, PageHead, Select, StatusPill, TextArea, ZAF_STATUS, cx, formatDay, siteUrl, useDraft, useTitle, useToast } from '../ui'
import { ZAF_STATUSES, pad2 } from './Zaf'

const BUILT_IN_BOOKS = new Set(['book-i', 'book-ii', 'book-iii', 'book-iv', 'book-v', 'book-vi', 'book-vii', 'book-viii'])

export default function ZafBookEditorRoute() {
  const { slug } = useParams()
  return <BookPage key={slug} slug={slug} />
}

/** A book's own page: its details on the left, its sections on the right. */
function BookPage({ slug }: { slug?: string }) {
  const { state, commit } = useStore()
  const toast = useToast()
  const alert = useAlert()
  const navigate = useNavigate()
  const book = state.books.find((b) => b.slug === slug)
  const { draft, setDraft, dirty, discard } = useDraft<ZBook>(book)
  const [lang, setLang] = useState<Lang>('en')
  const [filter, setFilter] = useState<'all' | Status>('all')
  useTitle(book ? `Book ${book.roman} · ${book.title.en}` : 'Book not found')

  if (!book || !draft) {
    return (
      <div className="z-page">
        <EmptyState icon="folder" title="This book does not exist" text="It may have been deleted." action={<Btn to="/zms/zaf/">Back to the library</Btn>} />
      </div>
    )
  }

  const saveDetails = () => {
    commit((s) => ({ ...s, books: s.books.map((b) => (b.slug === book.slug ? { ...b, title: draft.title, summary: draft.summary, status: draft.status } : b)) }), {
      area: 'zaf',
      action: 'Updated book',
      target: `Book ${book.roman} · ${draft.title.en}`,
      link: `/zms/zaf/books/${book.slug}/`,
    })
    toast(`Book ${book.roman} saved`)
  }

  const setStatus = (sec: ZSection, status: Status) => {
    commit((st) => ({ ...st, books: st.books.map((b) => (b.slug === book.slug ? { ...b, sections: b.sections.map((x) => (x.id === sec.id ? { ...x, status, updatedAt: nowIso() } : x)) } : b)) }), {
      area: 'zaf',
      action: `Marked ${ZAF_STATUS[status][0].toLowerCase()}`,
      target: `${sec.id} · ${sec.title.en}`,
      link: `/zms/zaf/sections/${sec.id}/`,
    })
    toast(`${sec.id} is now “${ZAF_STATUS[status][0]}”`)
  }

  const removeSection = async (sec: ZSection) => {
    const ok = await alert.confirm({
      title: `Delete ${sec.id}?`,
      text: drafted[sec.id] ? 'This section has published text. It is removed from the book in this workspace.' : `“${sec.title.en}” is removed from Book ${book.roman}.`,
      confirmText: 'Yes, delete',
      danger: true,
    })
    if (!ok) return
    commit((st) => ({ ...st, books: st.books.map((b) => (b.slug === book.slug ? { ...b, sections: b.sections.filter((x) => x.id !== sec.id) } : b)) }), { area: 'zaf', action: 'Deleted section', target: sec.id })
    toast(`${sec.id} deleted`)
  }

  const done = book.sections.filter((s) => s.status !== 'planned').length
  const rows = book.sections.filter((s) => filter === 'all' || s.status === filter)

  return (
    <div className="z-page">
      <PageHead
        back={{ to: '/zms/zaf/', label: 'ZAF library' }}
        eyebrow={`Book ${book.roman}`}
        title={
          <span className="z-titleline">
            {book.title.en}
            <StatusPill map={ZAF_STATUS} value={book.status} />
          </span>
        }
        desc={`${book.sections.length} sections · ${done} drafted`}
        actions={
          <>
            {BUILT_IN_BOOKS.has(book.slug) && (
              <Btn variant="ghost" icon="external-link" href={siteUrl(`zaf/books/${book.slug}/`)}>
                View on site
              </Btn>
            )}
            <Btn variant="primary" icon="plus" to={`/zms/zaf/sections/new/?book=${book.slug}`}>
              Add section
            </Btn>
          </>
        }
      />

      <div className="z-grid z-grid--book">
        <div className="z-stack">
          <Card title="Book details" actions={<LangTabs value={lang} onChange={setLang} />}>
            <div className="z-form">
              <Input label={`Title (${lang.toUpperCase()})`} value={draft.title[lang]} onChange={(e) => setDraft((d) => (d ? { ...d, title: { ...d.title, [lang]: e.target.value } } : d))} />
              <TextArea label={`Summary (${lang.toUpperCase()})`} rows={4} value={draft.summary[lang]} onChange={(e) => setDraft((d) => (d ? { ...d, summary: { ...d.summary, [lang]: e.target.value } } : d))} />
              <Select label="Status" value={draft.status} onChange={(e) => setDraft((d) => (d ? { ...d, status: e.target.value as Status } : d))} options={ZAF_STATUSES.map((s) => [s, ZAF_STATUS[s][0]])} />
              <div className="z-btnrow z-btnrow--end">
                {dirty && (
                  <Btn variant="ghost" onClick={discard}>
                    Cancel
                  </Btn>
                )}
                <Btn variant="primary" icon="check" onClick={saveDetails} disabled={!dirty}>
                  Save details
                </Btn>
              </div>
            </div>
          </Card>
          <Card className="z-card--danger">
            <div className="z-dangerrow">
              <p className="z-muted z-small">Delete this book and its {book.sections.length} sections.</p>
              <ConfirmButton
                title={`Delete Book ${book.roman}?`}
                text={`“${book.title.en}” and its ${book.sections.length} sections are removed from the library.`}
                onConfirm={() => {
                  commit((s) => ({ ...s, books: s.books.filter((b) => b.slug !== book.slug) }), { area: 'zaf', action: 'Deleted book', target: `Book ${book.roman} · ${book.title.en}` })
                  toast(`Book ${book.roman} deleted`)
                  navigate('/zms/zaf/')
                }}
              />
            </div>
          </Card>
        </div>

        <Card pad={false} title={`Sections (${book.sections.length})`}>
          <div className="z-toolbar">
            <div className="z-chips" role="group" aria-label="Filter by status">
              {(['all', 'draft', 'planned', 'review', 'accepted'] as const).map((f) => (
                <button key={f} type="button" className={cx('z-filter', filter === f && 'is-active')} onClick={() => setFilter(f)} aria-pressed={filter === f}>
                  {f === 'all' ? 'All' : ZAF_STATUS[f][0]}
                  <span>{f === 'all' ? book.sections.length : book.sections.filter((s) => s.status === f).length}</span>
                </button>
              ))}
            </div>
          </div>
          {rows.length === 0 ? (
            <EmptyState
              icon="book"
              title={book.sections.length ? 'No sections with this status' : 'No sections yet'}
              action={
                <Btn icon="plus" to={`/zms/zaf/sections/new/?book=${book.slug}`}>
                  Add the first section
                </Btn>
              }
            />
          ) : (
            <div className="z-table-wrap">
              <table className="z-table">
                <thead>
                  <tr>
                    <th scope="col">Section</th>
                    <th scope="col">Status</th>
                    <th scope="col" className="z-hide-md">
                      Updated
                    </th>
                    <th scope="col">
                      <span className="z-sr">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((sec) => (
                    <tr key={sec.id}>
                      <td>
                        <Link to={`/zms/zaf/sections/${sec.id}/`} className="z-cellink">
                          <span className="z-cellink__num">{pad2(sec.number)}</span>
                          <span>
                            <strong>{sec.title.en}</strong>
                            <small className="z-mono">
                              {sec.id} · v{sec.version}
                            </small>
                          </span>
                        </Link>
                      </td>
                      <td>
                        <span className="z-select z-select--status">
                          <select className="z-input" value={sec.status} onChange={(e) => setStatus(sec, e.target.value as Status)} aria-label={`Status of ${sec.id}`}>
                            {ZAF_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {ZAF_STATUS[st][0]}
                              </option>
                            ))}
                          </select>
                          <i className={`z-dot z-dot--${ZAF_STATUS[sec.status][1]}`} aria-hidden="true" />
                        </span>
                      </td>
                      <td className="z-hide-md z-muted z-small">{formatDay(sec.updatedAt)}</td>
                      <td>
                        <div className="z-rowactions">
                          {drafted[sec.id] && <Btn variant="ghost" size="sm" icon="external-link" href={siteUrl(`zaf/books/${book.slug}/${sec.slug}/`)} aria-label={`Read ${sec.id} on the site`} title="Read on site" />}
                          <IconBtn icon="edit-2" label={`Edit ${sec.id}`} onClick={() => navigate(`/zms/zaf/sections/${sec.id}/`)} />
                          <IconBtn icon="trash-2" tone="danger" label={`Delete ${sec.id}`} onClick={() => void removeSection(sec)} />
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
    </div>
  )
}

const ROMAN: [number, string][] = [
  [1000, 'M'],
  [900, 'CM'],
  [500, 'D'],
  [400, 'CD'],
  [100, 'C'],
  [90, 'XC'],
  [50, 'L'],
  [40, 'XL'],
  [10, 'X'],
  [9, 'IX'],
  [5, 'V'],
  [4, 'IV'],
  [1, 'I'],
]

function toRoman(n: number): string {
  let out = ''
  for (const [v, r] of ROMAN) while (n >= v) ((out += r), (n -= v))
  return out
}

/** Creates a new book, then opens it. */
export function NewBook() {
  useTitle('New book')
  const { state, commit } = useStore()
  const toast = useToast()
  const navigate = useNavigate()
  const [lang, setLang] = useState<Lang>('en')
  const [roman, setRoman] = useState(() => {
    let n = state.books.length + 1
    while (state.books.some((b) => b.roman === toRoman(n))) n++
    return toRoman(n)
  })
  const [title, setTitle] = useState({ en: '', fr: '' })
  const [summary, setSummary] = useState({ en: '', fr: '' })
  const [status, setStatus] = useState<Status>('planned')
  const [submitted, setSubmitted] = useState(false)
  const cleanRoman = roman.trim().toUpperCase()
  const slug = `book-${cleanRoman.toLowerCase()}`
  const error = !title.en.trim() ? 'The English title is required.' : !/^[IVXLCDM]+$/.test(cleanRoman) ? 'Use a Roman numeral, e.g. IX.' : state.books.some((b) => b.slug === slug) ? `Book ${cleanRoman} already exists.` : ''

  const create = () => {
    setSubmitted(true)
    if (error) {
      setLang('en')
      return
    }
    const book: ZBook = { slug, roman: cleanRoman, title, summary, status, sections: [] }
    commit((s) => ({ ...s, books: [...s.books, book] }), { area: 'zaf', action: 'Created book', target: `Book ${cleanRoman} · ${title.en}`, link: `/zms/zaf/books/${slug}/` })
    toast(`Book ${cleanRoman} created`)
    navigate(`/zms/zaf/books/${slug}/`)
  }

  return (
    <div className="z-page z-page--form">
      <PageHead
        back={{ to: '/zms/zaf/', label: 'ZAF library' }}
        title="New book"
        desc="Add a book to the library. You can add its sections right after."
        actions={
          <>
            <Btn to="/zms/zaf/">Cancel</Btn>
            <Btn variant="primary" icon="check" onClick={create}>
              Create book
            </Btn>
          </>
        }
      />
      <Card>
        <div className="z-form">
          <LangTabs value={lang} onChange={setLang} />
          <div className="z-form__row z-form__row--narrow">
            <Input label="Book number" value={roman} onChange={(e) => setRoman(e.target.value)} className="z-input z-mono" hint={`Address: /zaf/books/${slug}/`} />
            <Select label="Status" value={status} onChange={(e) => setStatus(e.target.value as Status)} options={ZAF_STATUSES.map((s) => [s, ZAF_STATUS[s][0]])} />
          </div>
          <Input label={`Title (${lang.toUpperCase()})`} value={title[lang]} onChange={(e) => setTitle({ ...title, [lang]: e.target.value })} error={submitted && error ? error : ''} placeholder={lang === 'en' ? 'e.g. Data Governance Handbook' : 'ex. Manuel de gouvernance des données'} />
          <TextArea label={`Summary (${lang.toUpperCase()})`} rows={3} value={summary[lang]} onChange={(e) => setSummary({ ...summary, [lang]: e.target.value })} />
        </div>
      </Card>
    </div>
  )
}
