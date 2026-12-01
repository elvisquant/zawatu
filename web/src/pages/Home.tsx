import { caseStudy, drafted } from 'virtual:content-index'
import { CtaBand } from '../components/blocks'
import { ArticleCard, useJournal } from '../components/cards'
import { PracticeRow, Terminal } from '../components/home'
import { FeatherIcon, type FeatherName } from '../components/FeatherIcon'
import { ApproachSteps } from '../components/practice'
import { StripeGradient } from '../components/StripeGradient'
import { SHead, ServiceBentoGrid } from '../components/stripe'
import { Button, Container, L, StatusBadge, TextLink, withEm } from '../components/ui'
import { LibraryMap } from '../components/zaf/LibraryMap'
import { Symbol } from '../components/Logo'
import { SITE } from '../content/site'
import { books, draftedCount, isReadable, library, pad2, totalSections } from '../content/zaf'
import { useLang, useT } from '../i18n/lang'
import { asset } from '../lib/assets'
import { Seo } from '../lib/head'

export default function Home() {
  const t = useT()
  return (
    <div className="home">
      <Seo title={t.meta.homeTitle} description={t.home.intro} />
      <Hero />
      <PracticeRow />
      <Bento />
      <ZafDeveloper />
      <LibraryStats />

      <section className="s-section" aria-labelledby="approach-title">
        <Container>
          <SHead id="approach-title" eyebrow={t.approach.title} title={t.approach.heading} lead={t.approach.intro} />
          <ApproachSteps layout="cards" />
          <p className="s-more">
            <TextLink to="approach/">{t.home.approach.cta}</TextLink>
          </p>
        </Container>
      </section>

      <Stories />
      <JournalPreview />
      <CtaBand />
    </div>
  )
}


function Hero() {
  const t = useT()
  const lang = useLang()
  const bookOne = books[0]!
  const readable = bookOne.sections.filter(isReadable)
  const latest = readable.at(-1)
  const latestMeta = latest ? drafted[latest.id] : undefined

  return (
    <section className="s-hero">
      <div className="s-hero__band" aria-hidden="true">
        <StripeGradient className="s-hero__canvas" />
      </div>
      <Container className="s-hero__inner">
        <div className="s-hero__copy">
          <h1 className="s-hero__title">
            {t.home.heroLines.map((line) => (
              <span key={line} className="s-hero__line">
                {line}
              </span>
            ))}
            <em className="s-hero__line">{t.home.heroAccent}</em>
          </h1>
          <p className="s-hero__intro">{t.home.intro}</p>
          <div className="actions">
            <Button to="contact/" variant="dark">
              {t.nav.talk}
            </Button>
            <Button to="zaf/" variant="ghost-dark">
              {t.home.exploreZaf}
            </Button>
          </div>
        </div>

        <div className="s-hero__visual" aria-hidden="true">
          <div className="ui-window">
            <div className="ui-window__bar">
              <i />
              <i />
              <i />
              <span>zawatu.com/zaf</span>
            </div>
            <div className="ui-window__body">
              <ul className="ui-window__side">
                <li className="ui-kicker">{t.zaf.book}s</li>
                {books.map((b) => (
                  <li key={b.slug} className={b.roman === 'I' ? 'is-active' : undefined}>
                    <span>{b.roman}</span>
                    {b.title[lang]}
                  </li>
                ))}
              </ul>
              <div className="ui-window__main">
              <div className="ui-window__head">
                <div>
                  <p className="ui-kicker">ZAF · v{library.version}</p>
                  <p className="ui-title">{t.zaf.mapTitle}</p>
                </div>
                <StatusBadge status="draft" />
              </div>
              <div className="mini-map">
                {books.map((b) => (
                  <div key={b.slug} className="mini-map__row">
                    <span className="mini-map__cells">
                      {b.sections.map((s) => (
                        <i key={s.id} className={isReadable(s) ? 'is-draft' : undefined} />
                      ))}
                    </span>
                  </div>
                ))}
              </div>
              <div className="ui-window__foot">
                <span>{t.zaf.progressLabel(draftedCount, totalSections)}</span>
                <span className="ui-bar">
                  <span style={{ width: `${Math.max((draftedCount / totalSections) * 100, 3)}%` }} />
                </span>
              </div>
              </div>
            </div>
          </div>

          {latest && latestMeta && (
            <div className="ui-phone">
              <span className="ui-phone__island" />
              <div className="ui-phone__status">
                <span>9:41</span>
                <span className="ui-phone__icons">
                  <i />
                  <i />
                  <i />
                  <b />
                </span>
              </div>
              <div className="ui-phone__app">
                <div className="ui-phone__appbar">
                  <span className="ui-phone__logo">
                    <Symbol size={12} />
                  </span>
                  ZAF · {t.zaf.book} {bookOne.roman}
                </div>
                <span className="ui-title">{latest.title[lang]}</span>
                <span className="ui-phone__progress">
                  <span />
                </span>
                <span className="ui-phone__label">{t.zaf.inThisSection}</span>
                <ol className="ui-phone__toc">
                  {latestMeta.subheads[lang].slice(0, 5).map((h, i) => (
                    <li key={h} className={i === 2 ? 'is-current' : undefined}>
                      {h}
                    </li>
                  ))}
                </ol>
                <span className="ui-phone__figure">
                  <span className="ui-phone__figure-label">{t.common.figure}</span>
                  <span className="ui-phone__figure-grid">
                    <i />
                    <i className="is-accent" />
                    <i />
                    <i />
                    <i />
                    <i className="is-dark" />
                  </span>
                </span>
                <span className="ui-phone__cta">{t.common.readMore} →</span>
              </div>
              <span className="ui-phone__home" />
            </div>
          )}
        </div>
      </Container>
    </section>
  )
}

function Bento() {
  const t = useT()
  const b = t.home.bento
  return (
    <section className="s-section" aria-labelledby="bento-title">
      <Container>
        <SHead id="bento-title" eyebrow={b.eyebrow} title={t.home.expertise.title} lead={t.home.expertise.intro} />
        <ServiceBentoGrid />
      </Container>
    </section>
  )
}

function ZafDeveloper() {
  const t = useT()
  const z = t.home.zaf
  const icons: FeatherName[] = ['target', 'key', 'link', 'trending-up']
  return (
    <section className="section section--dark s-dev" aria-labelledby="zaf-dev-title">
      <span className="s-dev__glow" aria-hidden="true" />
      <Container>
        <div className="s-dev__grid">
          <div>
            <p className="s-eyebrow s-eyebrow--light">{t.home.zafDev.eyebrow}</p>
            <h2 id="zaf-dev-title" className="s-title">
              {withEm(z.title)}
            </h2>
            <p className="s-lead">{z.intro}</p>
            <ol className="s-dev__principles">
              {z.principles.map((p, i) => (
                <li key={p}>
                  <span className="s-dev__icon">
                    <FeatherIcon name={icons[i]!} size={18} />
                  </span>
                  <span>
                    <span className="s-dev__num">{pad2(i + 1)}</span>
                    {p}
                  </span>
                </li>
              ))}
            </ol>
            <div className="actions">
              <Button to="zaf/" variant="lime">
                {t.home.zafDev.cta}
              </Button>
              <Button to="zaf/case-study/" variant="ghost">
                {t.home.caseStudy.cta}
              </Button>
            </div>
            <p className="fine s-dev__note">{z.note}</p>
          </div>
          <Terminal />
        </div>
      </Container>
    </section>
  )
}

function LibraryStats() {
  const t = useT()
  const z = t.home.zaf
  const stats: [string, string, FeatherName][] = [
    [String(books.length), z.stats.books, 'book'],
    [String(totalSections), z.stats.sections, 'list'],
    [pad2(draftedCount), z.stats.drafted, 'file-text'],
    [library.version, z.stats.version, 'tag'],
  ]
  return (
    <section className="s-section s-section--white" aria-labelledby="stats-title">
      <Container>
        <SHead id="stats-title" eyebrow={t.home.stats.eyebrow} title={t.home.stats.title} lead={t.zaf.mapText} />
        <dl className="s-stats">
          {stats.map(([value, label, icon]) => (
            <div key={label} className="s-stats__item">
              <dt>
                <span className="s-stats__icon">
                  <FeatherIcon name={icon} size={20} />
                </span>
                {label}
              </dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <div className="ui-window ui-window--frame">
          <div className="ui-window__bar" aria-hidden="true">
            <i />
            <i />
            <i />
            <span>zawatu.com/zaf</span>
          </div>
          <LibraryMap />
        </div>
      </Container>
    </section>
  )
}

function Stories() {
  const t = useT()
  const lang = useLang()
  const c = t.home.caseStudy
  return (
    <section className="s-section s-section--white" aria-labelledby="stories-title">
      <Container>
        <SHead id="stories-title" eyebrow={t.home.stories.eyebrow} title={t.home.stories.title} />
        <div className="stories">
          <figure className="story story--quote">
            <blockquote className="story__quote">
              <p>{t.about.note}</p>
            </blockquote>
            <figcaption className="story__person">
              <span className="story__avatar" aria-hidden="true">
                EN
              </span>
              <span>
                <strong>{SITE.founder}</strong>
                <span>{t.about.role}</span>
              </span>
            </figcaption>
            <TextLink to="about/">{t.home.founder.cta}</TextLink>
          </figure>
          <L to="zaf/case-study/" className="story story--case">
            <span className="s-eyebrow s-eyebrow--light">{c.eyebrow}</span>
            <span className="story__title">{caseStudy[lang].title}</span>
            <span className="story__meta">{c.asideMeta}</span>
            <span className="story__note">{c.asideNote}</span>
            <img className="story__img" src={asset('images/case-study.svg')} alt="" width="480" height="220" loading="lazy" decoding="async" />
            <span className="s-link s-link--light">
              {c.cta} <span aria-hidden="true">›</span>
            </span>
          </L>
        </div>
      </Container>
    </section>
  )
}

function JournalPreview() {
  const t = useT()
  const items = useJournal().slice(0, 3)
  return (
    <section className="s-section" aria-labelledby="journal-title">
      <Container>
        <div className="s-head-row">
          <SHead id="journal-title" eyebrow={t.nav.journal} title={t.journal.title} lead={t.journal.intro} />
          <TextLink to="blog/">{t.home.journal.cta}</TextLink>
        </div>
        <div className="article-grid">
          {items.map((item) => (
            <ArticleCard key={item.slug} item={item} />
          ))}
        </div>
      </Container>
    </section>
  )
}
