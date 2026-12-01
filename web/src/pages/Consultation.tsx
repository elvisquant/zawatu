import { CtaBand } from '../components/blocks'
import { FeatherIcon } from '../components/FeatherIcon'
import { DeliverablesTracker, GradientHero, IconTile, SHead } from '../components/stripe'
import { Button, Container, TextLink } from '../components/ui'
import { SITE } from '../content/site'
import { useT } from '../i18n/lang'
import { Seo } from '../lib/head'

export default function Consultation() {
  const t = useT()
  const b = t.booking
  return (
    <>
      <Seo title={t.review.title} description={t.review.desc} />
      <GradientHero eyebrow={t.consultation.eyebrow} title={t.review.title} intro={t.review.desc} aside={<DeliverablesTracker />}>
        <div className="actions">
          <Button href={SITE.calendly} variant="dark">
            {b.button}
          </Button>
          <Button to="contact/" variant="ghost-dark">
            {t.nav.talk}
          </Button>
        </div>
      </GradientHero>

      <section className="s-section s-section--white" aria-labelledby="booking-title">
        <Container>
          <SHead id="booking-title" eyebrow={b.eyebrow} title={b.title} lead={b.text} />
          <div className="grid-s grid-s--3">
            <article className="card-s">
              <IconTile name="calendar" />
              <h3 className="card-s__title">{b.button}</h3>
              <p className="card-s__text">{b.text}</p>
              <span className="card-s__link">
                <TextLink href={SITE.calendly}>Calendly</TextLink>
              </span>
            </article>
            <article className="card-s">
              <IconTile name="clock" />
              <h3 className="card-s__title">{b.beforeTitle}</h3>
              <p className="card-s__text">{b.beforeText}</p>
              <span className="card-s__link">
                <TextLink href={`mailto:${SITE.email}`}>{SITE.email}</TextLink>
              </span>
            </article>
            <article className="card-s">
              <IconTile name="file-text" />
              <h3 className="card-s__title">{t.contact.writingTitle}</h3>
              <p className="card-s__text">{t.review.note}</p>
              <span className="card-s__link">
                <TextLink to="approach/">{t.home.approach.cta}</TextLink>
              </span>
            </article>
          </div>
        </Container>
      </section>

      <section className="s-section" aria-labelledby="policy-title">
        <Container narrow>
          <details id="booking-policy" className="policy">
            <summary id="policy-title">
              <span className="icon-tile" aria-hidden="true">
                <FeatherIcon name="file-text" size={18} />
              </span>
              <span>{t.consultation.policyTitle}</span>
              <FeatherIcon name="arrow-right" size={16} className="policy__chevron" />
            </summary>
            <p>{t.consultation.policy}</p>
          </details>
        </Container>
      </section>
      <CtaBand />
    </>
  )
}
