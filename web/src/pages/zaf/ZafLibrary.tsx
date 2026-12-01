import { caseStudy } from 'virtual:content-index'
import { CtaBand } from '../../components/blocks'
import { FeatherIcon } from '../../components/FeatherIcon'
import { GradientHero, IconTile, SHead, WindowBar } from '../../components/stripe'
import { Button, Container, StatusBadge, TextLink, plain } from '../../components/ui'
import { BookCard } from '../../components/zaf/BookCard'
import { LibraryMap } from '../../components/zaf/LibraryMap'
import { MethodExplorer } from '../../components/zaf/MethodExplorer'
import { books, draftedCount, isReadable, library, totalSections } from '../../content/zaf'
import { formatDate, useLang, useT } from '../../i18n/lang'
import { Seo } from '../../lib/head'

export default function ZafLibrary() {
  const t = useT()
  const lang = useLang()
  const z = t.zaf

  return (
    <>
      <Seo title={plain(z.title)} description={z.intro} />
      <GradientHero eyebrow={z.eyebrow} title={z.title} intro={z.intro} aside={<LibraryCard />}>
        <div className="actions">
          <Button to="zaf/books/book-i/" variant="dark">
            {z.openBookOne}
          </Button>
          <Button to="zaf/governance/" variant="ghost-dark">
            {z.publicationRules}
          </Button>
        </div>
      </GradientHero>

      <section className="s-section" aria-labelledby="map-title">
        <Container>
          <SHead id="map-title" eyebrow={z.mapTitle} title={z.sequenceTitle} lead={z.progress} />
          <div className="ui-window ui-window--frame">
            <WindowBar url="zawatu.com/zaf" />
            <LibraryMap />
          </div>
          <p className="fine map-note">{z.mapText}</p>
        </Container>
      </section>

      <section className="s-section s-section--white" aria-labelledby="books-title">
        <Container>
          <SHead id="books-title" eyebrow={`ZAF / ${books.length} ${z.book.toLowerCase()}s`} title={z.booksTitle} />
          <div className="book-grid">
            {books.map((book, i) => (
              <BookCard key={book.slug} book={book} featured={i === 0} />
            ))}
          </div>
        </Container>
      </section>

      <section className="section section--dark s-dev" aria-labelledby="method-title">
        <span className="s-dev__glow" aria-hidden="true" />
        <Container>
          <SHead id="method-title" eyebrow={z.methodEyebrow} title={z.methodTitle} lead={z.methodText} light />
          <MethodExplorer />
        </Container>
      </section>

      <section className="s-section" aria-labelledby="resources-title">
        <Container>
          <SHead id="resources-title" eyebrow={z.resourcesEyebrow} title={z.resourcesTitle} />
          <div className="grid-s grid-s--3">
            <article className="card-s">
              <IconTile name="book-open" />
              <h3 className="card-s__title">{z.readTitle}</h3>
              <p className="card-s__text">{z.readText}</p>
              <span className="card-s__link">
                <TextLink to="zaf/governance/">{z.editorialMethod}</TextLink>
              </span>
            </article>
            <article className="card-s">
              <IconTile name="compass" />
              <h3 className="card-s__title">{caseStudy[lang].title}</h3>
              <p className="card-s__text">{caseStudy[lang].summary}</p>
              <span className="card-s__link">
                <TextLink to="zaf/case-study/">{t.home.caseStudy.cta}</TextLink>
              </span>
            </article>
            <article className="card-s">
              <IconTile name="layers" />
              <h3 className="card-s__title">{z.supportTitle}</h3>
              <p className="card-s__text">{z.supportText}</p>
              <span className="card-s__link link-stack">
                <TextLink to="zaf/reference-study/">{z.openReference}</TextLink>
                <TextLink to="zaf/changelog/">{z.releaseHistory}</TextLink>
              </span>
            </article>
          </div>
          <p className="fine work-note">{z.note}</p>
        </Container>
      </section>
      <CtaBand />
    </>
  )
}

/** Hero visual: the library's drafting progress as a product window. */
function LibraryCard() {
  const t = useT()
  const lang = useLang()
  const z = t.zaf
  const percent = Math.round((draftedCount / totalSections) * 1000) / 10
  return (
    <div className="ui-card">
      <WindowBar url="zawatu.com/zaf" />
      <div className="ui-card__body">
        <div className="lib-card__head">
          <span className="ui-kicker">ZAF-LIB · v{library.version}</span>
          <StatusBadge status="draft" />
        </div>
        <p className="lib-card__value">
          {draftedCount}
          <span>/{totalSections}</span>
        </p>
        <p className="lib-card__label">{z.progressLabel(draftedCount, totalSections)}</p>
        <span className="ui-bar lib-card__bar" role="img" aria-label={`${percent}%`}>
          <span style={{ width: `${Math.max(percent, 3)}%` }} />
        </span>
        <ul className="lib-card__books">
          {books.map((b) => (
            <li key={b.slug}>
              <span className="lib-card__roman">{b.roman}</span>
              <span className="lib-card__name">{b.title[lang]}</span>
              <span className="lib-card__count">
                {b.sections.filter(isReadable).length}/{b.sections.length}
              </span>
            </li>
          ))}
        </ul>
        <p className="lib-card__meta">
          <FeatherIcon name="clock" size={14} />
          {z.updated} {formatDate(library.date, lang)} · {library.owner}
        </p>
      </div>
    </div>
  )
}
