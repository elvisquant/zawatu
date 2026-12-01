import { useParams } from 'react-router'
import { BentoArt } from '../components/bento'
import { CtaBand } from '../components/blocks'
import { FeatherIcon } from '../components/FeatherIcon'
import { GradientHero, IconTile, SHead, ServiceTile, WindowBar } from '../components/stripe'
import { Button, Container, TextLink } from '../components/ui'
import { useT } from '../i18n/lang'
import { SERVICE_FEATHER } from '../lib/assets'
import { Seo } from '../lib/head'
import NotFound from './NotFound'

export default function ServiceDetail() {
  const t = useT()
  const { slug } = useParams()
  const index = t.services.findIndex((s) => s.slug === slug)
  const service = t.services[index]
  if (!service) return <NotFound />
  const others = t.services.filter((s) => s.slug !== service.slug)

  return (
    <>
      <Seo title={service.title} description={service.desc} />
      <GradientHero
        eyebrow={`${t.servicesPage.eyebrow} / 0${index + 1}`}
        title={service.title}
        intro={service.desc}
        aside={
          <div className="ui-card">
            <WindowBar url={`zawatu.com/services/${service.slug}`} />
            <div className="service-art">
              <BentoArt kind={service.icon} />
            </div>
            <div className="ui-card__body">
              <p className="ui-kicker">{t.servicesPage.deliverablesTitle}</p>
              <ul className="deliverable-list">
                {service.deliverables.map((d) => (
                  <li key={d}>
                    <span className="deliverable-list__check" aria-hidden="true">
                      <FeatherIcon name="check" size={13} strokeWidth={2.5} />
                    </span>
                    {d}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        }
      >
        <div className="actions">
          <Button to="contact/" variant="dark">
            {t.nav.talk}
          </Button>
          <Button to="consultation/" variant="ghost-dark">
            {t.home.bento.reviewCta}
          </Button>
        </div>
      </GradientHero>

      {/* Context and where engagements start */}
      <section className="s-section s-section--white" aria-labelledby="context-title">
        <Container>
          <div className="split-s">
            <SHead id="context-title" eyebrow={service.short} title={t.servicesPage.contextTitle} lead={t.home.expertise.intro} />
            <article className="card-s">
              <IconTile name={SERVICE_FEATHER[service.icon]} />
              <p className="s-eyebrow">{t.review.eyebrow}</p>
              <h3 className="card-s__title">{t.review.title}</h3>
              <p className="card-s__text">{t.review.desc}</p>
              <p className="card-s__text fine">{t.review.note}</p>
              <span className="card-s__link">
                <TextLink to="consultation/">{t.home.bento.reviewCta}</TextLink>
              </span>
            </article>
          </div>
        </Container>
      </section>

      {service.slug === 'data-engineering' && (
        <section className="section section--dark s-dev" aria-labelledby="ai-title">
          <span className="s-dev__glow" aria-hidden="true" />
          <Container>
            <div className="s-dev__grid">
              <SHead id="ai-title" eyebrow={t.home.aiArea} title={t.servicesPage.aiTitle} lead={t.servicesPage.aiText} light />
              <div className="dark-panel">
                <span className="icon-tile icon-tile--dark" aria-hidden="true">
                  <FeatherIcon name="cpu" size={20} />
                </span>
                <ul className="dark-list">
                  {service.deliverables.map((d) => (
                    <li key={d}>
                      <FeatherIcon name="check" size={14} strokeWidth={2.5} />
                      {d}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Container>
        </section>
      )}

      <section className="s-section" aria-labelledby="other-title">
        <Container>
          <SHead id="other-title" eyebrow={t.servicesPage.eyebrow} title={t.servicesPage.otherServices} />
          <div className="bento bento--three">
            {others.map((s) => (
              <ServiceTile key={s.slug} service={s} />
            ))}
          </div>
        </Container>
      </section>
      <CtaBand />
    </>
  )
}
