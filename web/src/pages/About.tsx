import { CtaBand } from '../components/blocks'
import { FeatherIcon, type FeatherName } from '../components/FeatherIcon'
import { GradientHero, IconTile, SHead, WindowBar } from '../components/stripe'
import { Button, Container, L, TextLink, plain } from '../components/ui'
import { SITE } from '../content/site'
import { useT } from '../i18n/lang'
import { Seo } from '../lib/head'

const CAREER_ICONS: FeatherName[] = ['code', 'users', 'layers', 'compass']
const AREA_ICONS: FeatherName[] = ['share-2', 'database', 'code', 'server', 'cpu']
const WORK_ICONS: FeatherName[] = ['book-open', 'git-branch', 'file-text']

export default function About() {
  const t = useT()
  const a = t.about

  return (
    <>
      <Seo title={t.nav.about} description={a.intro} />
      <GradientHero eyebrow={t.nav.about} title={a.title} intro={a.intro} aside={<ProfileCard />}>
        <div className="actions">
          <Button to="contact/" variant="dark">
            {t.nav.talk}
          </Button>
          <Button href={SITE.linkedin} variant="ghost-dark">
            LinkedIn
          </Button>
        </div>
      </GradientHero>

      {/* Founder */}
      <section className="s-section s-section--white" aria-labelledby="founder-title">
        <Container>
          <div className="split-s">
            <div>
              <SHead id="founder-title" eyebrow={a.founderEyebrow} title={SITE.founder} lead={a.body} />
            </div>
            <figure className="story story--quote">
              <blockquote className="story__quote">
                <p>{a.note}</p>
              </blockquote>
              <figcaption className="story__person">
                <span className="story__avatar" aria-hidden="true">
                  EN
                </span>
                <span>
                  <strong>{SITE.founder}</strong>
                  <span>{a.role}</span>
                </span>
              </figcaption>
            </figure>
          </div>
        </Container>
      </section>

      {/* Career */}
      <section className="s-section" aria-labelledby="career-title">
        <Container>
          <SHead id="career-title" eyebrow={a.backgroundEyebrow} title={a.backgroundTitle} lead={a.backgroundText} />
          <ol className="career">
            {a.timeline.map((item, i) => (
              <li key={item.org} className="career__item">
                <IconTile name={CAREER_ICONS[i]!} />
                <span className="career__stage">{item.stage}</span>
                <h3 className="career__org">{item.org}</h3>
                <p className="career__role">{item.role}</p>
                <p className="career__desc">{item.desc}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* Why Zawatu — dark */}
      <section className="section section--dark s-dev" aria-labelledby="why-title">
        <span className="s-dev__glow" aria-hidden="true" />
        <Container>
          <div className="s-dev__grid s-dev__grid--top">
            <div>
              <SHead id="why-title" eyebrow={a.whyEyebrow} title={a.whyTitle} light />
              {a.whyText.map((p) => (
                <p key={p} className="s-lead">
                  {p}
                </p>
              ))}
            </div>
            <div className="dark-panel">
              <IconTile name="target" tone="dark" />
              <h3 className="dark-panel__title">{a.practiceTitle}</h3>
              {a.practiceText.map((p) => (
                <p key={p}>{p}</p>
              ))}
              <TextLink to="services/">{a.practiceCta}</TextLink>
            </div>
          </div>
        </Container>
      </section>

      {/* Experience applied */}
      <section className="s-section s-section--white" aria-labelledby="experience-title">
        <Container>
          <SHead id="experience-title" eyebrow={a.experienceEyebrow} title={a.tableTitle} />
          <div className="grid-s grid-s--3">
            {a.tableRows.map(([area, experience, deliverables], i) => (
              <article key={area} className="card-s">
                <IconTile name={AREA_ICONS[i] ?? 'layers'} />
                <h3 className="card-s__title">{area}</h3>
                <p className="card-s__label">{a.tableHeaders[1]}</p>
                <p className="card-s__text">{experience}</p>
                <p className="card-s__label">{a.tableHeaders[2]}</p>
                <p className="card-s__text">{deliverables}</p>
              </article>
            ))}
            <L to="services/" className="card-s card-s--dark">
              <IconTile name="arrow-up-right" tone="dark" />
              <h3 className="card-s__title">{a.practiceTitle}</h3>
              <p className="card-s__text">{t.home.expertise.intro}</p>
              <span className="card-s__link s-link s-link--light">
                {a.practiceCta} <span aria-hidden="true">›</span>
              </span>
            </L>
          </div>
        </Container>
      </section>

      {/* ZAF and work you can examine */}
      <section className="s-section" aria-labelledby="work-title">
        <Container>
          <div className="s-head-row">
            <SHead id="work-title" eyebrow="ZAF" title={a.zafTitle} lead={a.zafText} />
            <Button to="zaf/" variant="dark">
              {a.zafCta}
            </Button>
          </div>
          <h3 className="sub-title">{a.workTitle}</h3>
          <div className="grid-s grid-s--3">
            {a.work.map((w, i) => {
              const externalLink = w.to.startsWith('https:')
              return (
                <article key={w.title} className="card-s">
                  <IconTile name={WORK_ICONS[i]!} />
                  <h3 className="card-s__title">{w.title}</h3>
                  <p className="card-s__text">{w.desc}</p>
                  <span className="card-s__link">{externalLink ? <TextLink href={w.to}>{w.label}</TextLink> : <TextLink to={w.to}>{w.label}</TextLink>}</span>
                </article>
              )
            })}
          </div>
          <p className="fine work-note">{a.workNote}</p>
        </Container>
      </section>

      <CtaBand />
    </>
  )
}

/** Hero visual: a profile card in the same window style as the home page mockups. */
function ProfileCard() {
  const t = useT()
  const a = t.about
  return (
    <div className="ui-card">
      <WindowBar url="zawatu.com/about" />
      <div className="ui-card__body">
        <div className="profile-ui__head">
          <span className="profile-ui__avatar" aria-hidden="true">
            EN
          </span>
          <div>
            <p className="ui-title">{SITE.founder}</p>
            <p className="profile-ui__role">{a.role}</p>
          </div>
        </div>
        <ul className="profile-ui__facts">
          <li>
            <FeatherIcon name="map-pin" size={16} />
            {a.location}
          </li>
          <li>
            <FeatherIcon name="mail" size={16} />
            <a href={`mailto:${SITE.technicalEmail}`}>{SITE.technicalEmail}</a>
          </li>
          <li>
            <FeatherIcon name="linkedin" size={16} />
            <a href={SITE.linkedin} target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
          </li>
        </ul>
        <p className="ui-kicker">{plain(t.home.practiceLabel)}</p>
        <ul className="profile-ui__chips">
          {t.services.map((s) => (
            <li key={s.slug}>{s.short}</li>
          ))}
          <li>{t.home.aiArea}</li>
        </ul>
      </div>
    </div>
  )
}
