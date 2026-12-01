import { useT } from '../i18n/lang'
import { ServiceCard } from './cards'
import { FeatherIcon, type FeatherName } from './FeatherIcon'
import { CheckIcon } from './Icons'
import { Button, Eyebrow, cx } from './ui'

export function ServicesGrid() {
  const t = useT()
  return (
    <div className="service-grid">
      {t.services.map((s, i) => (
        <ServiceCard key={s.slug} service={s} index={i} />
      ))}
    </div>
  )
}

/** The Systems & Data Architecture Review: the recommended starting engagement. */
export function ReviewFeature({ eyebrow, cta = true }: { eyebrow?: string; cta?: boolean }) {
  const t = useT()
  return (
    <div className="review">
      <div className="review__intro">
        <Eyebrow>{eyebrow ?? t.review.eyebrow}</Eyebrow>
        <h2 className="review__title">{t.review.title}</h2>
        <p className="review__desc">{t.review.desc}</p>
        {cta && (
          <div className="actions">
            <Button to="contact/">{t.nav.talk}</Button>
            <Button to="consultation/" variant="secondary">
              {t.booking.eyebrow}
            </Button>
          </div>
        )}
      </div>
      <div className="review__card">
        <p className="review__card-title">{t.review.outputsTitle}</p>
        <ul className="review__outputs">
          {t.review.outputs.map((o) => (
            <li key={o}>
              <span className="review__check">
                <CheckIcon size={14} />
              </span>
              {o}
            </li>
          ))}
        </ul>
        <p className="review__note">{t.review.note}</p>
      </div>
    </div>
  )
}

const STEP_ICONS: FeatherName[] = ['users', 'search', 'pen-tool', 'calendar', 'check-circle']

export function ApproachSteps({ layout = 'row' }: { layout?: 'row' | 'column' | 'cards' }) {
  const t = useT()
  return (
    <ol className={cx('steps', `steps--${layout}`)}>
      {t.approach.steps.map((step, i) => (
        <li key={step.title} className="step">
          {layout === 'cards' && (
            <span className="step__icon">
              <FeatherIcon name={STEP_ICONS[i]!} size={22} />
            </span>
          )}
          <span className="step__num">{String(i + 1).padStart(2, '0')}</span>
          <h3 className="step__title">{step.title}</h3>
          <p className="step__desc">{step.desc}</p>
        </li>
      ))}
    </ol>
  )
}
