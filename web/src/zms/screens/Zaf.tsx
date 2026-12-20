import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { drafted } from 'virtual:content-index'
import { nowIso, useStore } from '../store'
import type { Lang, Status, ZSection } from '../types'
import { Badge, Btn, Card, EmptyState, IconBtn, LangTabs, PageHead, StatusPill, Tabs, ZAF_STATUS, cx, formatDay, siteUrl, useTitle, useToast } from '../ui'

export const ZAF_STATUSES = Object.keys(ZAF_STATUS) as Status[]
export const pad2 = (n: number) => String(n).padStart(2, '0')

export default function Zaf() {
  useTitle('ZAF library')
  const { state, commit } = useStore()
  const toast = useToast()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') === 'releases' ? 'releases' : 'books'
  const book = state.books.find((b) => b.slug === params.get('book')) ?? state.books[0]!
  const [filter, setFilter] = useState<'all' | Status>('all')

  const setParam = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(changes)) v == null ? next.delete(k) : next.set(k, v)
    setParams(next, { replace: true })
  }

  const all = state.books.flatMap((b) => b.sections)
  const draftedCount = all.filter((s) => s.status !== 'planned').length
  const latest = [...state.releases].filter((r) => /^\d/.test(r.version)).sort((a, b) => b.version.localeCompare(a.version, undefined, { numeric: true }))[0]
  const rows = book.sections.filter((s) => filter === 'all' || s.status === filter)

  const setStatus = (s: ZSection, status: Status) => {
    commit((st) => ({ ...st, books: st.books.map((b) => (b.slug === book.slug ? { ...b, sections: b.sections.map((x) => (x.id === s.id ? { ...x, status, updatedAt: nowIso() } : x)) } : b)) }), {
      area: 'zaf',
      action: `Marked ${ZAF_STATUS[status][0].toLowerCase()}`,
      target: `${s.id} · ${s.title.en}`,
      link: `/zms/zaf/sections/${s.id}/`,
    })
    toast(`${s.id} is now “${ZAF_STATUS[status][0]}”`)
  }

  return (
    <div className="z-page">
      <PageHead
        title="ZAF library"
        desc="The eight books of the Zawatu Architecture Framework, their sections and the release history."
        actions={
          tab === 'books' ? (
            <Btn variant="primary" icon="plus" to={`/zms/zaf/sections/new/?book=${book.slug}`}>
              Add section
            </Btn>
          ) : (
            <Btn variant="primary" icon="plus" to="/zms/zaf/releases/new/">
              New release
            </Btn>
          )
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
                <button key={b.slug} type="button" className={cx('z-booklist__item', b.slug === book.slug && 'is-active')} onClick={() => setParam({ book: b.slug })} aria-current={b.slug === book.slug}>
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
                <Btn size="sm" icon="edit-2" to={`/zms/zaf/books/${book.slug}/`}>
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
                          <Link to={`/zms/zaf/sections/${s.id}/`} className="z-cellink">
                            <span className="z-cellink__num">{pad2(s.number)}</span>
                            <span>
                              <strong>{s.title.en}</strong>
                              <small className="z-mono">{s.id}</small>
                            </span>
                          </Link>
                        </td>
                        <td>
                          <span className="z-select z-select--status">
                            <select className="z-input" value={s.status} onChange={(e) => setStatus(s, e.target.value as Status)} aria-label={`Status of ${s.id}`}>
                              {ZAF_STATUSES.map((st) => (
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
                            <IconBtn icon="edit-2" label={`Edit ${s.id}`} onClick={() => navigate(`/zms/zaf/sections/${s.id}/`)} />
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
        <Releases />
      )}
    </div>
  )
}

function Releases() {
  const { state } = useStore()
  const [lang, setLang] = useState<Lang>('en')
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
              <Btn size="sm" variant="ghost" icon="edit-2" to={`/zms/zaf/releases/${r.id}/`} className="z-ml-auto">
                Edit
              </Btn>
            </div>
            <p className={cx('z-release__text', !r.text[lang] && 'z-muted')}>{r.text[lang] || 'No text in this language yet.'}</p>
          </li>
        ))}
      </ol>
    </Card>
  )
}
