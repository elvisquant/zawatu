import { caseStudy, dossier } from 'virtual:content-index'
import { CtaBand } from '../../components/blocks'
import { FeatherIcon } from '../../components/FeatherIcon'
import { GradientHero, IconTile, SHead, WindowBar } from '../../components/stripe'
import { Button, Container, L, TextLink } from '../../components/ui'
import { pad2 } from '../../content/zaf'
import { useLang, useT } from '../../i18n/lang'
import { Seo } from '../../lib/head'

const chapterPath = (slug: string) => `zaf/documentation/${slug}/`

export default function ReferenceStudy() {
  const t = useT()
  const lang = useLang()
  const d = t.dossier
  const first = dossier.chapters[0]

  return (
    <>
      <Seo title={`${d.title} · ${t.nav.zafMenu.items[3]!.title}`} description={d.intro} />
      <GradientHero eyebrow={d.eyebrow} title={d.title} intro={d.intro} aside={<ChapterPanel />}>
        <div className="actions">
          {first && (
            <Button to={chapterPath(first.slug)} variant="dark">
              {d.start}
            </Button>
          )}
          <Button to="zaf/case-study/" variant="ghost-dark">
            {d.caseLink}
          </Button>
        </div>
      </GradientHero>

      <section className="s-section s-section--white" aria-labelledby="reading-title">
        <Container>
          <div className="split-s split-s--top">
            <SHead id="reading-title" eyebrow={d.contents} title={d.readingTitle} lead={d.readingText} />
            <aside className="boundary boundary--card">
              <IconTile name="info" />
              <p>{d.scope}</p>
            </aside>
          </div>
          <ol className="chapter-grid">
            {dossier.chapters.map((c) => (
              <li key={c.slug}>
                <L to={chapterPath(c.slug)} className="chapter-card">
                  <span className="chapter-card__num">{pad2(c.number)}</span>
                  <span className="chapter-card__title">{c.title[lang]}</span>
                  <span className="chapter-card__desc">
                    {c.subheads[lang]
                      .slice(0, 3)
                      .map((h) => h.replace(/^\d+\.\d+\s*/, ''))
                      .join(' · ')}
                  </span>
                  <span className="chapter-card__arrow" aria-hidden="true">
                    <FeatherIcon name="arrow-right" size={16} />
                  </span>
                </L>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section className="section section--dark s-dev" aria-labelledby="method-title">
        <span className="s-dev__glow" aria-hidden="true" />
        <Container>
          <div className="s-dev__grid">
            <SHead id="method-title" eyebrow="ZAF" title={d.methodTitle} lead={d.methodText} light />
            <div className="dark-panel">
              <IconTile name="compass" tone="dark" />
              <h3 className="dark-panel__title">{caseStudy[lang].title}</h3>
              <p>{caseStudy[lang].summary}</p>
              <TextLink to="zaf/case-study/">{d.caseLink}</TextLink>
            </div>
          </div>
        </Container>
      </section>
      <CtaBand />
    </>
  )
}

/** Hero visual: every chapter of the dossier as a navigable grid. */
function ChapterPanel() {
  const t = useT()
  const lang = useLang()
  const d = t.dossier
  const edition = d.scope.split(' · ').slice(1, 3).join(' · ')
  return (
    <div className="ui-card">
      <WindowBar url="zawatu.com/zaf/reference-study" />
      <div className="ui-card__body">
        <div className="lib-card__head">
          <span className="ui-kicker">{d.contents}</span>
          <span className="plan__pill">1.0</span>
        </div>
        <p className="lib-card__value">
          {dossier.chapters.length}
          <span> {d.chapter.toLowerCase()}s</span>
        </p>
        <ol className="chapter-tiles">
          {dossier.chapters.map((c) => (
            <li key={c.slug}>
              <L to={chapterPath(c.slug)} className="chapter-tiles__tile" title={c.title[lang]} aria-label={`${d.chapter} ${pad2(c.number)} · ${c.title[lang]}`}>
                {pad2(c.number)}
              </L>
            </li>
          ))}
        </ol>
        <p className="lib-card__meta">
          <FeatherIcon name="file-text" size={14} />
          {edition}
        </p>
      </div>
    </div>
  )
}
