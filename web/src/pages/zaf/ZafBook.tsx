import { useParams } from 'react-router'
import { CtaBand } from '../../components/blocks'
import { FeatherIcon } from '../../components/FeatherIcon'
import { GradientHero, IconTile, SHead, WindowBar } from '../../components/stripe'
import { Button, Container, L, StatusBadge, cx } from '../../components/ui'
import type { Book } from '../../content/types'
import { bookPath, bookVersion, books, findBook, isReadable, library, pad2, sectionPath } from '../../content/zaf'
import { formatDate, useLang, useT } from '../../i18n/lang'
import { Seo } from '../../lib/head'
import NotFound from '../NotFound'

const PREVIEW_SECTIONS = 5

export default function ZafBook() {
  const t = useT()
  const lang = useLang()
  const z = t.zaf
  const book = findBook(useParams().book)
  if (!book) return <NotFound />

  const isOne = book.roman === 'I'
  const done = book.sections.filter(isReadable).length
  const first = book.sections.find(isReadable)

  return (
    <>
      <Seo title={`${z.book} ${book.roman} · ${book.title[lang]}`} description={book.summary[lang]} />
      <GradientHero eyebrow={`ZAF / ${z.book} ${book.roman}`} title={book.title[lang]} intro={book.summary[lang]} aside={<BookPanel book={book} />}>
        <div className="actions">
          {first ? (
            <>
              <Button to={sectionPath(book, first)} variant="dark">
                {isOne ? z.readSectionOne : first.title[lang]}
              </Button>
              <Button to="zaf/" variant="ghost-dark">
                {z.backToLibrary}
              </Button>
            </>
          ) : (
            <>
              <Button to="zaf/" variant="dark">
                {z.backToLibrary}
              </Button>
              <Button to="zaf/governance/" variant="ghost-dark">
                {z.publicationRules}
              </Button>
            </>
          )}
        </div>
      </GradientHero>

      <nav className="book-switcher" aria-label={z.booksTitle}>
        <div className="container book-switcher__inner">
          <span className="book-switcher__label">
            <FeatherIcon name="book" size={15} />
            ZAF
          </span>
          {books.map((b) => (
            <L key={b.slug} to={bookPath(b)} className={cx('book-switcher__item', b === book && 'is-current')} aria-current={b === book ? 'page' : undefined} title={b.title[lang]}>
              {z.book} {b.roman}
            </L>
          ))}
        </div>
      </nav>

      <section className="s-section" aria-labelledby="contents-title">
        <Container>
          <div className="book-layout">
            <div className="book-layout__intro">
              <SHead id="contents-title" eyebrow={z.contents} title={`${done}/${book.sections.length} ${z.sections}`} lead={isOne ? z.progress : z.plannedBook} />
              <span className="ui-bar book-layout__bar" aria-hidden="true">
                <span style={{ width: `${Math.max((done / book.sections.length) * 100, 2)}%` }} />
              </span>
              <p className="fine">{book.roman === 'II' ? z.structureFounder : z.structureProposed}</p>
            </div>
            <ol className="book-sections">
              {book.sections.map((s) => {
                const readable = isReadable(s)
                let note = readable ? z.draftNote : z.plannedNote
                if (book.roman === 'II' && s.number === 8) note += z.kubernetesNote
                const inner = (
                  <>
                    <span className="book-section__num">{pad2(s.number)}</span>
                    <span className="book-section__body">
                      <span className="book-section__meta">
                        <code>{s.id}</code>
                        <StatusBadge status={s.status} />
                      </span>
                      <span className="book-section__title">{s.title[lang]}</span>
                      <span className="book-section__note">{note}</span>
                    </span>
                    {readable && (
                      <span className="book-section__arrow" aria-hidden="true">
                        <FeatherIcon name="arrow-right" size={18} />
                      </span>
                    )}
                  </>
                )
                return (
                  <li key={s.id} id={`section-${pad2(s.number)}`} className={cx('book-section', `is-${s.status}`)}>
                    {readable ? (
                      <L to={sectionPath(book, s)} className="book-section__link">
                        {inner}
                      </L>
                    ) : (
                      <div className="book-section__link">{inner}</div>
                    )}
                  </li>
                )
              })}
            </ol>
          </div>
          <aside className="boundary">
            <IconTile name="info" />
            <p>{book.roman === 'II' ? z.boundaryBookTwo : z.boundaryOther}</p>
          </aside>
        </Container>
      </section>
      <CtaBand />
    </>
  )
}

/** Hero visual: the book's identity and its first sections as a product window. */
function BookPanel({ book }: { book: Book }) {
  const t = useT()
  const lang = useLang()
  const z = t.zaf
  const done = book.sections.filter(isReadable).length
  const preview = book.sections.slice(0, PREVIEW_SECTIONS)
  const rest = book.sections.length - preview.length
  return (
    <div className="ui-card">
      <WindowBar url={`zawatu.com/${bookPath(book).replace(/\/$/, '')}`} />
      <div className="ui-card__body">
        <div className="lib-card__head">
          <span className="ui-kicker">
            ZAF-{book.roman} · v{bookVersion(book)}
          </span>
          <StatusBadge status={book.status} />
        </div>
        <div className="book-panel__hero">
          <span className="book-panel__roman" aria-hidden="true">
            {book.roman}
          </span>
          <p className="lib-card__value">
            {done}
            <span>/{book.sections.length}</span>
          </p>
        </div>
        <p className="lib-card__label">{z.progressLabel(done, book.sections.length)}</p>
        <ul className="toc-mini">
          {preview.map((s) => {
            const readable = isReadable(s)
            return (
              <li key={s.id} className={cx('toc-mini__row', readable && 'is-ready')}>
                <span className="toc-mini__num">{pad2(s.number)}</span>
                <span className="toc-mini__title">{s.title[lang]}</span>
                <FeatherIcon name={readable ? 'check-circle' : 'clock'} size={15} />
              </li>
            )
          })}
        </ul>
        {rest > 0 && <p className="toc-mini__more">+{rest} {z.sections}</p>}
        <p className="lib-card__meta">
          <FeatherIcon name="calendar" size={14} />
          {formatDate(library.date, lang)} · {library.owner} · {library.publisher}
        </p>
      </div>
    </div>
  )
}
