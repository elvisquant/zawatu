import type { ReactNode } from 'react'
import { useT } from '../i18n/lang'
import type { Service } from '../i18n/strings'
import { SERVICE_FEATHER } from '../lib/assets'
import { BentoArt } from './bento'
import { FeatherIcon, type FeatherName } from './FeatherIcon'
import { StripeGradient } from './StripeGradient'
import { Button, Container, L, cx, withEm } from './ui'

/** Stripe-style section heading: sage eyebrow, display title with emphasis, muted lead. */
export function SHead({
  id,
  eyebrow,
  title,
  lead,
  center,
  light,
}: {
  id?: string
  eyebrow: string
  title: string
  lead?: string
  center?: boolean
  light?: boolean
}) {
  return (
    <header className={cx('s-head', center && 's-head--center')}>
      <p className={cx('s-eyebrow', light && 's-eyebrow--light')}>{eyebrow}</p>
      <h2 id={id} className="s-title">
        {withEm(title)}
      </h2>
      {lead && <p className="s-lead">{lead}</p>}
    </header>
  )
}

/** Inner-page hero with the animated gradient band, as on the home page. */
export function GradientHero({
  eyebrow,
  title,
  intro,
  children,
  aside,
  align = 'center',
}: {
  eyebrow: ReactNode
  title: string
  intro?: ReactNode
  children?: ReactNode
  aside?: ReactNode
  align?: 'center' | 'start'
}) {
  return (
    <section className="g-hero">
      <div className="s-hero__band g-hero__band" aria-hidden="true">
        <StripeGradient className="s-hero__canvas" />
      </div>
      <Container className={cx('g-hero__inner', aside != null && 'g-hero__inner--split', align === 'start' && 'g-hero__inner--start')}>
        <div className="g-hero__copy">
          <p className="s-eyebrow">{eyebrow}</p>
          <h1 className="g-hero__title">{withEm(title)}</h1>
          {intro && <p className="g-hero__intro">{intro}</p>}
          {children}
        </div>
        {aside != null && <div className="g-hero__aside">{aside}</div>}
      </Container>
    </section>
  )
}

/** Feather icon on a soft sage tile. */
export function IconTile({ name, size = 20, tone = 'light' }: { name: FeatherName; size?: number; tone?: 'light' | 'dark' }) {
  return (
    <span className={cx('icon-tile', tone === 'dark' && 'icon-tile--dark')} aria-hidden="true">
      <FeatherIcon name={name} size={size} />
    </span>
  )
}

/** Browser-style window chrome used by the product mockups. */
export function WindowBar({ url }: { url: string }) {
  return (
    <div className="tracker__bar" aria-hidden="true">
      <i />
      <i />
      <i />
      <span>{url}</span>
    </div>
  )
}

const TRACKER_ICONS: FeatherName[] = ['map', 'search', 'git-branch', 'flag']

/** The review's deliverables as a small product window. */
export function DeliverablesTracker() {
  const t = useT()
  const b = t.home.bento
  return (
    <div className="tracker">
      <WindowBar url="zawatu.com/consultation" />
      <p className="tracker__title">{t.review.outputsTitle}</p>
      <ul className="tracker__list">
        {t.review.outputs.map((o, i) => (
          <li key={o} className="tracker__row">
            <span className="tracker__icon">
              <FeatherIcon name={TRACKER_ICONS[i]!} size={18} />
            </span>
            <span className="tracker__text">{o}</span>
            <span className="tracker__pill">
              <FeatherIcon name="check" size={12} strokeWidth={2.5} />
              {b.included}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** The Systems & Data Architecture Review card with its deliverables tracker. */
export function ReviewTracker({ headingLevel = 3 }: { headingLevel?: 2 | 3 }) {
  const t = useT()
  const b = t.home.bento
  const Heading = headingLevel === 2 ? 'h2' : 'h3'
  return (
    <article className="bento__card bento__card--review">
      <div className="bento__review-copy">
        <p className="s-eyebrow">{t.review.eyebrow}</p>
        <Heading className="bento__title">{t.review.title}</Heading>
        <p className="bento__text">{t.review.desc}</p>
        <div className="actions">
          <Button to="consultation/" variant="dark">
            {b.reviewCta}
          </Button>
        </div>
        <p className="bento__note">{t.review.note}</p>
      </div>
      <DeliverablesTracker />
    </article>
  )
}

/** A practice area as a bento card with its illustration. */
export function ServiceTile({ service }: { service: Service }) {
  const t = useT()
  return (
    <L to={`services/${service.slug}/`} className="bento__card bento__card--service">
      <span className="bento__icon">
        <FeatherIcon name={SERVICE_FEATHER[service.icon]} size={22} />
      </span>
      <span className="bento__title">{service.title}</span>
      <span className="bento__text">{service.desc}</span>
      <span className="s-link">
        {t.home.bento.learnMore} <span aria-hidden="true">›</span>
      </span>
      <span className="bento__art">
        <BentoArt kind={service.icon} />
      </span>
    </L>
  )
}

/** Review card plus the four practice areas (home page and Expertise overview). */
export function ServiceBentoGrid() {
  const t = useT()
  return (
    <div className="bento">
      <ReviewTracker />
      {t.services.map((s) => (
        <ServiceTile key={s.slug} service={s} />
      ))}
    </div>
  )
}
