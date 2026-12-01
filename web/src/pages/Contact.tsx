import { useId, useState, type FormEvent } from 'react'
import { FeatherIcon } from '../components/FeatherIcon'
import { GradientHero, IconTile, SHead, WindowBar } from '../components/stripe'
import { Container, TextLink } from '../components/ui'
import { SITE } from '../content/site'
import { useT } from '../i18n/lang'
import { Seo } from '../lib/head'

type FieldKey = keyof ReturnType<typeof useT>['contact']['labels']

export default function Contact() {
  const t = useT()
  const c = t.contact

  return (
    <>
      <Seo title={t.nav.contact} description={c.intro} />
      <GradientHero eyebrow={c.eyebrow} title={c.title} intro={c.intro} aside={<ChannelsCard />} />

      {/* Enquiry form, below the hero */}
      <section className="s-section" aria-labelledby="enquiry-title">
        <Container>
          <SHead id="enquiry-title" eyebrow={c.formEyebrow} title={c.formTitle} lead={c.formLead} center />
          <EnquiryForm />
        </Container>
      </section>

      <section className="s-section s-section--white" aria-labelledby="contact-info-title">
        <Container>
          <SHead id="contact-info-title" eyebrow={c.infoEyebrow} title={c.infoTitle} />
          <div className="grid-s grid-s--3">
            <article className="card-s">
              <IconTile name="calendar" />
              <h3 className="card-s__title">{t.booking.title}</h3>
              <p className="card-s__text">{t.booking.beforeText}</p>
              <span className="card-s__link">
                <TextLink href={SITE.calendly}>{t.booking.button}</TextLink>
              </span>
            </article>
            <article className="card-s">
              <IconTile name="file-text" />
              <h3 className="card-s__title">{c.writingTitle}</h3>
              <p className="card-s__text">{t.review.note}</p>
              <span className="card-s__link">
                <TextLink to="consultation/#booking-policy">{t.booking.policyLink}</TextLink>
              </span>
            </article>
            <article className="card-s">
              <IconTile name="map-pin" />
              <h3 className="card-s__title">{c.officeTitle}</h3>
              <p className="card-s__text">
                {SITE.address.building}
                <br />
                {SITE.address.floor}
                <br />
                {SITE.address.country}
              </p>
              <span className="card-s__link">
                <TextLink href={`mailto:${SITE.email}`}>{SITE.email}</TextLink>
              </span>
            </article>
          </div>
        </Container>
      </section>
    </>
  )
}

/** Hero visual: direct channels in the same window style as the About profile card. */
function ChannelsCard() {
  const t = useT()
  const c = t.contact
  const external = { target: '_blank', rel: 'noopener noreferrer' } as const
  return (
    <div className="ui-card">
      <WindowBar url="zawatu.com/contact" />
      <div className="ui-card__body">
        <p className="ui-kicker">{c.directTitle}</p>
        <ul className="channel-list">
          <li>
            <a href={`mailto:${SITE.email}`} className="channel-row">
              <IconTile name="mail" size={18} />
              <span>
                <span className="channel-row__label">Email</span>
                <span className="channel-row__value">{SITE.email}</span>
              </span>
              <FeatherIcon name="arrow-up-right" size={16} className="channel-row__go" />
            </a>
          </li>
          <li>
            <a href={SITE.whatsappUrl} className="channel-row" {...external}>
              <IconTile name="message-circle" size={18} />
              <span>
                <span className="channel-row__label">WhatsApp</span>
                <span className="channel-row__value">{SITE.whatsappDisplay}</span>
              </span>
              <FeatherIcon name="arrow-up-right" size={16} className="channel-row__go" />
            </a>
          </li>
          <li>
            <a href={SITE.calendly} className="channel-row" {...external}>
              <IconTile name="calendar" size={18} />
              <span>
                <span className="channel-row__label">Calendly</span>
                <span className="channel-row__value">{t.booking.button}</span>
              </span>
              <FeatherIcon name="arrow-up-right" size={16} className="channel-row__go" />
            </a>
          </li>
        </ul>
        <div className="channel-office">
          <FeatherIcon name="map-pin" size={16} />
          <span>
            <strong>{c.officeTitle}</strong>
            {SITE.address.building} · {SITE.address.floor}, {SITE.address.country}
          </span>
        </div>
      </div>
    </div>
  )
}

/** Enquiry form: prepares an email draft on the visitor's device (nothing is sent by the site). */
function EnquiryForm() {
  const t = useT()
  const c = t.contact
  const uid = useId()
  const [status, setStatus] = useState<'idle' | 'invalid' | 'opened'>('idle')

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    if (!form.checkValidity()) {
      setStatus('invalid')
      form.reportValidity()
      return
    }
    const data = new FormData(form)
    const lines = [
      c.mail.subject,
      ...c.mail.fields.map(([label, key]) => `${label}: ${String(data.get(key) ?? '').trim() || c.mail.empty}`),
      c.mail.closing,
    ]
    setStatus('opened')
    window.location.href = `mailto:${SITE.email}?subject=${encodeURIComponent(c.mail.subject)}&body=${encodeURIComponent(lines.join('\n\n'))}`
  }

  const field = (
    key: FieldKey,
    control: 'input' | 'textarea' | 'select',
    opts: { required?: boolean; type?: string; options?: string[]; autoComplete?: string; wide?: boolean } = {},
  ) => {
    const id = `${uid}-${key}`
    return (
      <div className={`field${opts.wide ? ' field--wide' : ''}`}>
        <label htmlFor={id}>
          {c.labels[key]}
          {opts.required && (
            <span className="field__req" aria-hidden="true">
              {' '}
              *
            </span>
          )}
        </label>
        {control === 'textarea' ? (
          <textarea id={id} name={key} rows={2} maxLength={3000} required={opts.required} />
        ) : control === 'select' ? (
          <select id={id} name={key}>
            {opts.options?.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        ) : (
          <input id={id} name={key} type={opts.type ?? 'text'} maxLength={300} required={opts.required} autoComplete={opts.autoComplete} />
        )}
      </div>
    )
  }

  return (
    <form className="form form--hero form--section" onSubmit={onSubmit} noValidate aria-label={c.formTitle}>
      <div className="form__grid">
        {field('name', 'input', { required: true, autoComplete: 'name' })}
        {field('email', 'input', { required: true, type: 'email', autoComplete: 'email' })}
        {field('company', 'input', { required: true, autoComplete: 'organization', wide: true })}
        {field('area', 'select', { options: c.areas })}
        {field('engagement', 'select', { options: c.engagements })}
        {field('details', 'textarea', { required: true, wide: true })}
        {field('outcome', 'textarea', { required: true, wide: true })}
        {field('budget', 'input', { wide: true })}
      </div>
      <button type="submit" className="btn btn--dark form__submit">
        <span>{c.submit}</span>
      </button>
      <p className="fine">{c.formNote}</p>
      <p className="form__status" role="status">
        {status === 'invalid' && c.invalid}
        {status === 'opened' && (
          <>
            {c.opened} {c.fallback} <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.
          </>
        )}
      </p>
    </form>
  )
}
