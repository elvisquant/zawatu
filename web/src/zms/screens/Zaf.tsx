import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { useStore } from '../store'
import type { Lang, Status, ZBook } from '../types'
import { Badge, Btn, Card, LangTabs, PageHead, Tabs, ZAF_STATUS, cx, formatDay, useTitle } from '../ui'

export const ZAF_STATUSES = Object.keys(ZAF_STATUS) as Status[]
export const pad2 = (n: number) => String(n).padStart(2, '0')

export default function Zaf() {
  useTitle('ZAF library')
  const { state } = useStore()
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') === 'releases' ? 'releases' : 'books'

  const all = state.books.flatMap((b) => b.sections)
  const drafted = all.filter((s) => s.status !== 'planned').length
  const latest = [...state.releases].filter((r) => /^\d/.test(r.version)).sort((a, b) => b.version.localeCompare(a.version, undefined, { numeric: true }))[0]

  return (
    <div className="z-page">
      <PageHead
        title="ZAF library"
        desc="Open a book to edit it and its sections. Releases record each new version of the library."
        actions={
          tab === 'books' ? (
            <Btn variant="primary" icon="plus" to="/zms/zaf/books/new/">
              New book
            </Btn>
          ) : (
            <Btn variant="primary" icon="plus" to="/zms/zaf/releases/new/">
              New release
            </Btn>
          )
        }
      />

      <div className="z-strip z-strip--4">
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
            {drafted}
            <small>/{all.length}</small>
          </strong>
        </div>
        <div>
          <span>In review</span>
          <strong>{all.filter((s) => s.status === 'review').length}</strong>
        </div>
      </div>

      <Tabs
        value={tab}
        onChange={(v) => setParams(v === 'books' ? {} : { tab: v }, { replace: true })}
        tabs={[
          ['books', 'Books', state.books.length],
          ['releases', 'Releases', state.releases.length],
        ]}
      />

      {tab === 'books' ? (
        <Card title="Books" desc="Click a book to open it.">
          <ul className="z-folders">
            {state.books.map((b) => (
              <li key={b.slug}>
                <Folder book={b} />
              </li>
            ))}
            <li>
              <Link to="/zms/zaf/books/new/" className="z-folder z-folder--new">
                <span className="z-folder__icon" aria-hidden="true">
                  <span className="z-folder__back" />
                  <span className="z-folder__front">+</span>
                </span>
                <span className="z-folder__label">New book</span>
              </Link>
            </li>
          </ul>
        </Card>
      ) : (
        <Releases />
      )}
    </div>
  )
}

/** A book shown as a folder, like a desktop shortcut. */
function Folder({ book }: { book: ZBook }) {
  const done = book.sections.filter((s) => s.status !== 'planned').length
  return (
    <Link to={`/zms/zaf/books/${book.slug}/`} className={cx('z-folder', done > 0 && 'is-active')} title={`Book ${book.roman} · ${book.title.en}`}>
      <span className="z-folder__icon" aria-hidden="true">
        <span className="z-folder__back" />
        <span className="z-folder__front">
          <span className="z-folder__roman">{book.roman}</span>
          <span className="z-folder__count">
            {done}/{book.sections.length}
          </span>
        </span>
      </span>
      <span className="z-folder__label">
        <small>Book {book.roman}</small>
        {book.title.en}
      </span>
    </Link>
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
