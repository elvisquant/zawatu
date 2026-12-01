import { CtaBand } from '../components/blocks'
import { FeatherIcon, type FeatherName } from '../components/FeatherIcon'
import { GradientHero, IconTile, ReviewTracker, SHead, WindowBar } from '../components/stripe'
import { Button, Container, plain } from '../components/ui'
import { MethodExplorer } from '../components/zaf/MethodExplorer'
import { useT } from '../i18n/lang'
import { Seo } from '../lib/head'

const STEP_ICONS: FeatherName[] = ['users', 'search', 'pen-tool', 'calendar', 'check-circle']

export default function Approach() {
  const t = useT()
  const ap = t.approach
  const z = t.zaf

  return (
    <>
      <Seo title={ap.title} description={plain(ap.heading)} />
      <GradientHero eyebrow={ap.title} title={ap.heading} intro={ap.intro} aside={<PlanWindow />}>
        <div className="actions">
          <Button to="contact/" variant="dark">
            {t.nav.talk}
          </Button>
          <Button to="consultation/" variant="ghost-dark">
            {t.home.bento.reviewCta}
          </Button>
        </div>
      </GradientHero>

      {/* The five steps as a vertical timeline */}
      <section className="s-section" aria-labelledby="steps-title">
        <Container>
          <SHead id="steps-title" eyebrow={ap.stepsEyebrow} title={ap.stepsTitle} lead={t.review.note} />
          <ol className="vsteps">
            {ap.steps.map((step, i) => (
              <li key={step.title} className="vsteps__item">
                <span className="vsteps__num">{String(i + 1).padStart(2, '0')}</span>
                <div className="vsteps__card">
                  <IconTile name={STEP_ICONS[i]!} />
                  <div>
                    <p className="vsteps__label">
                      {ap.step} {String(i + 1).padStart(2, '0')}
                    </p>
                    <h3 className="vsteps__title">{step.title}</h3>
                    <p className="vsteps__desc">{step.desc}</p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* The ZAF method behind the approach — dark */}
      <section className="section section--dark s-dev" aria-labelledby="method-title">
        <span className="s-dev__glow" aria-hidden="true" />
        <Container>
          <SHead id="method-title" eyebrow={z.methodEyebrow} title={z.methodTitle} lead={z.methodText} light />
          <MethodExplorer />
        </Container>
      </section>

      {/* Where engagements usually start */}
      <section className="s-section s-section--white" aria-labelledby="review-start">
        <Container>
          <SHead id="review-start" eyebrow={t.review.eyebrow} title={t.home.expertise.title} lead={t.home.expertise.intro} />
          <div className="review-solo">
            <ReviewTracker />
          </div>
        </Container>
      </section>

      <CtaBand />
    </>
  )
}

/** Hero visual: the five steps as an engagement plan window. */
function PlanWindow() {
  const t = useT()
  const ap = t.approach
  return (
    <div className="ui-card">
      <WindowBar url="zawatu.com/approach" />
      <div className="ui-card__body">
        <p className="ui-kicker">{ap.planTitle}</p>
        <ol className="plan">
          {ap.steps.map((step, i) => (
            <li key={step.title} className="plan__row">
              <span className="plan__icon">
                <FeatherIcon name={STEP_ICONS[i]!} size={16} />
              </span>
              <span className="plan__text">
                <span className="plan__title">{step.title}</span>
                <span className="plan__desc">{step.desc}</span>
              </span>
              <span className="plan__pill">{String(i + 1).padStart(2, '0')}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}
