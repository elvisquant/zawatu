import type { Book } from '../../content/types'
import { bookPath, isReadable } from '../../content/zaf'
import { useLang, useT } from '../../i18n/lang'
import { HoverArrow } from '../Icons'
import { L, StatusBadge, cx } from '../ui'

/** A volume of the ZAF library with its status and drafting progress. */
export function BookCard({ book, featured }: { book: Book; featured?: boolean }) {
  const t = useT()
  const lang = useLang()
  const done = book.sections.filter(isReadable).length
  const total = book.sections.length
  return (
    <L to={bookPath(book)} className={cx('book-card', featured && 'book-card--featured')}>
      <span className="book-card__roman" aria-hidden="true">
        {book.roman}
      </span>
      <span className="book-card__body">
        <span className="book-card__eyebrow">
          {t.zaf.book} {book.roman}
        </span>
        <span className="book-card__title">{book.title[lang]}</span>
        <span className="book-card__summary">{book.summary[lang]}</span>
      </span>
      <span className="book-card__foot">
        <StatusBadge status={book.status} className={featured ? 'status--on-dark' : undefined} />
        <span className="book-card__count">
          {done}/{total} {t.zaf.sections}
        </span>
        <span className="book-card__bar" aria-hidden="true">
          <span style={{ width: `${(done / total) * 100}%` }} />
        </span>
        <span className="book-card__arrow">
          <HoverArrow />
        </span>
      </span>
    </L>
  )
}

/** Book I → Book II → Books III–VIII: how decisions flow through the library. */
export function LibraryFlow() {
  const t = useT()
  return (
    <figure className="flow" aria-label={t.zaf.flowTitle}>
      <figcaption className="flow__title">{t.zaf.flowTitle}</figcaption>
      <ol className="flow__list">
        {t.zaf.flow.map((step, i) => (
          <li key={step.label} className={cx('flow__step', i === 0 && 'is-active')}>
            <span className="flow__index">{String(i + 1).padStart(2, '0')}</span>
            <span>
              <span className="flow__label">{step.label}</span>
              <span className="flow__sub">{step.sub}</span>
            </span>
          </li>
        ))}
      </ol>
    </figure>
  )
}
