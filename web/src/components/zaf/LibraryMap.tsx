import { useState } from 'react'
import type { Book, LibrarySection } from '../../content/types'
import { books, bookPath, isReadable, pad2, sectionPath } from '../../content/zaf'
import { useLang, useT } from '../../i18n/lang'
import { L, StatusBadge, cx } from '../ui'

interface Active {
  book: Book
  section: LibrarySection
}

/**
 * Status map of every section in the eight-book library. Each cell links to
 * the reader (drafted) or to the section's entry in its book (planned).
 */
export function LibraryMap({ tone = 'light', showDetail = true }: { tone?: 'light' | 'dark'; showDetail?: boolean }) {
  const t = useT()
  const lang = useLang()
  const [active, setActive] = useState<Active | null>(null)

  return (
    <div className={cx('libmap', `libmap--${tone}`)} onMouseLeave={() => setActive(null)}>
      <div className="libmap__rows">
        {books.map((book) => {
          const done = book.sections.filter(isReadable).length
          return (
            <div key={book.slug} className={cx('libmap__row', active?.book === book && 'is-active')}>
              <L to={bookPath(book)} className="libmap__book">
                <span className="libmap__roman">{book.roman}</span>
                <span className="libmap__name">{book.title[lang]}</span>
              </L>
              <ol className="libmap__cells" aria-label={`${t.zaf.book} ${book.roman} · ${book.title[lang]}`}>
                {book.sections.map((section) => (
                  <li key={section.id}>
                    <L
                      to={sectionPath(book, section)}
                      className={cx('libmap__cell', `is-${section.status}`, active?.section === section && 'is-current')}
                      aria-label={`${section.id} · ${section.title[lang]} · ${t.status[section.status]}`}
                      onMouseEnter={() => setActive({ book, section })}
                      onFocus={() => setActive({ book, section })}
                    >
                      <span aria-hidden="true">{pad2(section.number)}</span>
                    </L>
                  </li>
                ))}
              </ol>
              <span className="libmap__count">
                {done}/{book.sections.length}
              </span>
            </div>
          )
        })}
      </div>
      {showDetail && (
        <div className="libmap__detail" aria-live="polite">
          {active ? (
            <>
              <span className="libmap__id">{active.section.id}</span>
              <StatusBadge status={active.section.status} className={tone === 'dark' ? 'status--on-dark' : undefined} />
              <strong className="libmap__title">{active.section.title[lang]}</strong>
            </>
          ) : (
            <span className="libmap__hint">{t.zaf.mapHint}</span>
          )}
          <span className="libmap__legend" aria-hidden="true">
            <span>
              <i className="libmap__swatch is-draft" /> {t.status.draft}
            </span>
            <span>
              <i className="libmap__swatch is-planned" /> {t.status.planned}
            </span>
          </span>
        </div>
      )}
    </div>
  )
}
