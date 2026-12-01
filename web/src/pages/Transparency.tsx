import { CtaBand } from '../components/blocks'
import { FeatherIcon, type FeatherName } from '../components/FeatherIcon'
import { GradientHero, WindowBar } from '../components/stripe'
import { Button } from '../components/ui'
import { SITE } from '../content/site'
import { useT } from '../i18n/lang'
import { Seo } from '../lib/head'

const FACT_ICONS: FeatherName[] = ['lock', 'mail', 'alert-circle', 'eye-off', 'server', 'calendar']

export default function Transparency() {
  const t = useT()
  const p = t.transparency
  // The policy is one paragraph; each sentence is one commitment. Contact details become the action.
  const sentences = p.text.split(/(?<=\.)\s+(?=[A-ZÉÈÀ])/)
  const [lead, ...rest] = sentences
  const facts = rest.filter((s) => !s.includes('@'))

  return (
    <>
      <Seo title={p.title} description={p.text} />
      <GradientHero
        eyebrow={p.eyebrow}
        title={p.title}
        intro={lead}
        aside={
          <div className="ui-card">
            <WindowBar url="zawatu.com/transparency" />
            <div className="ui-card__body">
              <ul className="fact-list">
                {facts.map((fact, i) => (
                  <li key={fact}>
                    <span className="plan__icon" aria-hidden="true">
                      <FeatherIcon name={FACT_ICONS[i] ?? 'shield'} size={16} />
                    </span>
                    <span>{fact}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        }
      >
        <div className="actions">
          <Button href={`mailto:${SITE.email}`} variant="dark">
            {SITE.email}
          </Button>
          <Button to="contact/" variant="ghost-dark">
            {t.nav.talk}
          </Button>
        </div>
      </GradientHero>
      <CtaBand />
    </>
  )
}
