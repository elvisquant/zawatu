import { CtaBand } from '../components/blocks'
import { FeatherIcon } from '../components/FeatherIcon'
import { ApproachSteps } from '../components/practice'
import { GradientHero, SHead, ServiceBentoGrid, WindowBar } from '../components/stripe'
import { Button, Container, L, TextLink, plain } from '../components/ui'
import { useT } from '../i18n/lang'
import { SERVICE_FEATHER } from '../lib/assets'
import { Seo } from '../lib/head'

export default function Services() {
  const t = useT()
  return (
    <>
      <Seo title={t.nav.expertise} description={t.home.expertise.intro} />
      <GradientHero eyebrow={t.servicesPage.eyebrow} title={t.home.expertise.title} intro={t.home.expertise.intro} aside={<PracticeCard />}>
        <div className="actions">
          <Button to="contact/" variant="dark">
            {t.nav.talk}
          </Button>
          <Button to="consultation/" variant="ghost-dark">
            {t.home.bento.reviewCta}
          </Button>
        </div>
      </GradientHero>

      <section className="s-section" aria-labelledby="practice-title">
        <Container>
          <SHead id="practice-title" eyebrow={t.home.bento.eyebrow} title={t.servicesPage.contextTitle} />
          <ServiceBentoGrid />
        </Container>
      </section>

      <section className="section section--dark s-dev" aria-labelledby="ai-title">
        <span className="s-dev__glow" aria-hidden="true" />
        <Container>
          <div className="s-dev__grid">
            <SHead id="ai-title" eyebrow={t.home.aiArea} title={t.servicesPage.aiTitle} lead={t.servicesPage.aiText} light />
            <div className="dark-panel">
              <span className="icon-tile icon-tile--dark" aria-hidden="true">
                <FeatherIcon name="cpu" size={20} />
              </span>
              <h3 className="dark-panel__title">{t.services[1]!.title}</h3>
              <p>{t.services[1]!.desc}</p>
              <TextLink to={`services/${t.services[1]!.slug}/`}>{t.home.bento.learnMore}</TextLink>
            </div>
          </div>
        </Container>
      </section>

      <section className="s-section s-section--white" aria-labelledby="approach-title">
        <Container>
          <SHead id="approach-title" eyebrow={t.approach.title} title={t.approach.heading} lead={t.approach.intro} />
          <ApproachSteps layout="cards" />
          <p className="s-more">
            <TextLink to="approach/">{t.home.approach.cta}</TextLink>
          </p>
        </Container>
      </section>
      <CtaBand />
    </>
  )
}

/** Hero visual: the four practice areas as a product window. */
function PracticeCard() {
  const t = useT()
  return (
    <div className="ui-card">
      <WindowBar url="zawatu.com/services" />
      <div className="ui-card__body">
        <p className="ui-kicker">{plain(t.nav.expertiseMenu.heading)}</p>
        <ul className="plan">
          {t.services.map((s, i) => (
            <li key={s.slug}>
              <L to={`services/${s.slug}/`} className="plan__row plan__row--link">
                <span className="plan__icon">
                  <FeatherIcon name={SERVICE_FEATHER[s.icon]} size={16} />
                </span>
                <span className="plan__text">
                  <span className="plan__title">{s.title}</span>
                  <span className="plan__desc">{s.desc}</span>
                </span>
                <span className="plan__pill">0{i + 1}</span>
              </L>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
