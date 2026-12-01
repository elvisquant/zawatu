import { SITE } from '../content/site'
import type { ContentBlock, FigureSet } from '../content/types'
import { useLang, useT } from '../i18n/lang'
import { AnchorHeading } from './doc/AnchorHeading'
import { FigureView } from './Figure'
import { FeatherIcon } from './FeatherIcon'
import { CalendarIcon, ChatIcon, MailIcon } from './Icons'
import { Button, Callout, Container, DataTable, Eyebrow, TextLink, withEm } from './ui'

const slug = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

/** Anchor for a block heading: numbered case-study stages become `stage-05`. */
export const blockHeadingId = (text: string) => {
  const stage = /^(\d{2}) \//.exec(text)
  return stage ? `stage-${stage[1]}` : slug(text)
}

/** Renders structured content blocks (worked case study, long-form analyses). */
export function Blocks({ blocks, figures }: { blocks: ContentBlock[]; figures: FigureSet }) {
  const t = useT()
  const lang = useLang()
  return (
    <div className="prose">
      {blocks.map((b, i) => {
        switch (b.type) {
          case 'p':
            return <p key={i}>{b.text}</p>
          case 'h2':
            return (
              <AnchorHeading key={i} id={blockHeadingId(b.text)}>
                {b.text}
              </AnchorHeading>
            )
          case 'note':
            return <Callout key={i}>{b.text}</Callout>
          case 'code':
            return (
              <pre key={i} className="code">
                <code>{b.text}</code>
              </pre>
            )
          case 'list':
            return (
              <ul key={i} className="checklist">
                {b.items.map((item, j) => (
                  <li key={j}>{item}</li>
                ))}
              </ul>
            )
          case 'table':
            return <DataTable key={i} head={b.headers} rows={b.rows} label={t.common.tableRegion} />
          case 'diagram':
            return <FigureView key={i} figure={figures[b.kind]?.[lang]} />
          case 'links':
            return (
              <div key={i} className="references">
                <h2>{t.journal.references}</h2>
                <ul>
                  {b.items.map(([name, url]) => (
                    <li key={url}>
                      <TextLink href={url}>{name}</TextLink>
                    </li>
                  ))}
                </ul>
              </div>
            )
        }
      })}
    </div>
  )
}

/** Closing call to action used across the site (Stripe-style "get started" block). */
export function CtaBand({ title, text }: { title?: string; text?: string }) {
  const t = useT()
  const [book, zaf] = t.cta.options
  return (
    <section className="cta-band" aria-labelledby="cta-title">
      <Container>
        <div className="cta-band__grid">
          <div className="cta-band__copy">
            <h2 id="cta-title">{withEm(title ?? t.cta.title)}</h2>
            <p>{text ?? t.cta.text}</p>
            <div className="actions">
              <Button to="contact/">{t.nav.talk}</Button>
              <Button href={`mailto:${SITE.email}`} variant="secondary" arrow={false}>
                {SITE.email}
              </Button>
            </div>
          </div>
          <ul className="cta-band__options">
            {book && (
              <li>
                <span className="cta-band__icon" aria-hidden="true">
                  <FeatherIcon name="calendar" size={22} />
                </span>
                <h3>{book.title}</h3>
                <p>{book.text}</p>
                <TextLink href={SITE.calendly}>{book.link}</TextLink>
              </li>
            )}
            {zaf && (
              <li>
                <span className="cta-band__icon" aria-hidden="true">
                  <FeatherIcon name="book-open" size={22} />
                </span>
                <h3>{zaf.title}</h3>
                <p>{zaf.text}</p>
                <TextLink to="zaf/">{zaf.link}</TextLink>
              </li>
            )}
          </ul>
        </div>
      </Container>
    </section>
  )
}

/** Calendly booking block with the scope reminder and policy link. */
export function Booking() {
  const t = useT()
  return (
    <section className="section section--soft" aria-labelledby="booking-title">
      <Container>
        <div className="booking">
          <div className="booking__main">
            <Eyebrow>{t.booking.eyebrow}</Eyebrow>
            <h2 id="booking-title" className="booking__title">
              {t.booking.title}
            </h2>
            <p>{t.booking.text}</p>
            <div className="actions">
              <Button href={SITE.calendly} variant="primary">
                <CalendarIcon size={16} /> {t.booking.button}
              </Button>
              <TextLink href={`mailto:${SITE.email}`}>{SITE.email}</TextLink>
            </div>
          </div>
          <aside className="booking__aside">
            <h3>{t.booking.beforeTitle}</h3>
            <p>{t.booking.beforeText}</p>
            <TextLink to="consultation/#booking-policy">{t.booking.policyLink}</TextLink>
          </aside>
        </div>
      </Container>
    </section>
  )
}

/** Direct contact channels. */
export function ContactChannels() {
  const t = useT()
  return (
    <ul className="channels">
      <li>
        <a className="channel" href={`mailto:${SITE.email}`}>
          <MailIcon />
          <span>
            <span className="channel__label">Email</span>
            <span className="channel__value">{SITE.email}</span>
          </span>
        </a>
      </li>
      <li>
        <a className="channel" href={SITE.whatsappUrl} target="_blank" rel="noopener noreferrer">
          <ChatIcon />
          <span>
            <span className="channel__label">WhatsApp</span>
            <span className="channel__value">{SITE.whatsappDisplay}</span>
          </span>
        </a>
      </li>
      <li>
        <a className="channel" href={SITE.calendly} target="_blank" rel="noopener noreferrer">
          <CalendarIcon />
          <span>
            <span className="channel__label">Calendly</span>
            <span className="channel__value">{t.booking.button}</span>
          </span>
        </a>
      </li>
    </ul>
  )
}
