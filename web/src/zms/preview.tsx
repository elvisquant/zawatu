import { useEffect, useRef, type KeyboardEvent } from 'react'
import { Logo } from '../components/Logo'
import { withEm } from '../components/ui'
import type { Block, BlockType, Lang, SitePage } from './types'
import { Icon, cx, mediaUrl } from './ui'

export const BLOCK_META: Record<BlockType, { label: string; icon: string; desc: string }> = {
  hero: { label: 'Hero', icon: 'layout', desc: 'Large heading on the gradient band, with buttons.' },
  text: { label: 'Text', icon: 'align-left', desc: 'Eyebrow, heading and paragraphs.' },
  cards: { label: 'Cards', icon: 'grid', desc: 'A heading followed by a grid of cards.' },
  cta: { label: 'Call to action', icon: 'zap', desc: 'Dark band that invites the next step.' },
  image: { label: 'Image', icon: 'image', desc: 'An illustration from the media library.' },
  quote: { label: 'Quote', icon: 'message-square', desc: 'A quotation with a name and role.' },
}

const paragraphs = (text: string) => text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)

function Buttons({ a, b, dark }: { a?: string; b?: string; dark?: boolean }) {
  if (!a && !b) return null
  return (
    <div className="zp-actions">
      {a && <span className={cx('zp-btn', dark ? 'zp-btn--light' : 'zp-btn--dark')}>{a} ›</span>}
      {b && <span className={cx('zp-btn', dark ? 'zp-btn--ghost-light' : 'zp-btn--ghost')}>{b} ›</span>}
    </div>
  )
}

export function BlockView({ block, lang }: { block: Block; lang: Lang }) {
  const c = block.content[lang]
  const empty = <span className="zp-empty">{lang === 'fr' ? 'Texte français manquant' : 'No text yet'}</span>
  switch (block.type) {
    case 'hero':
      return (
        <section className="zp-hero">
          <span className="zp-hero__band" aria-hidden="true" />
          {c.eyebrow && <p className="zp-eyebrow">{c.eyebrow}</p>}
          <h1 className="zp-h1">{c.title ? withEm(c.title) : empty}</h1>
          {c.body && <p className="zp-lead">{c.body}</p>}
          <Buttons a={c.ctaLabel} b={c.cta2Label} />
        </section>
      )
    case 'text':
      return (
        <section className="zp-section">
          {c.eyebrow && <p className="zp-eyebrow">{c.eyebrow}</p>}
          {c.title && <h2 className="zp-h2">{withEm(c.title)}</h2>}
          {paragraphs(c.body).map((p, i) => (
            <p key={i} className="zp-p">
              {p}
            </p>
          ))}
          {!c.title && !c.body && empty}
          {c.ctaLabel && <span className="zp-link">{c.ctaLabel} ›</span>}
        </section>
      )
    case 'cards':
      return (
        <section className="zp-section">
          {c.eyebrow && <p className="zp-eyebrow">{c.eyebrow}</p>}
          {c.title ? <h2 className="zp-h2">{withEm(c.title)}</h2> : empty}
          {c.body && <p className="zp-p">{c.body}</p>}
          <div className="zp-cards">
            {c.items.map((item, i) => (
              <div key={i} className="zp-card">
                {item.icon ? (
                  <span className="zp-card__icon">
                    <Icon name={item.icon} size={13} />
                  </span>
                ) : (
                  <span className="zp-card__num">{String(i + 1).padStart(2, '0')}</span>
                )}
                <strong>{item.title || '—'}</strong>
                {item.text && <span>{item.text}</span>}
              </div>
            ))}
          </div>
          {c.caption && <p className="zp-fine">{c.caption}</p>}
          {c.ctaLabel && <span className="zp-link">{c.ctaLabel} ›</span>}
        </section>
      )
    case 'cta':
      return (
        <section className="zp-cta">
          <h2 className="zp-h2">{c.title ? withEm(c.title) : empty}</h2>
          {c.body && <p className="zp-p">{c.body}</p>}
          <Buttons a={c.ctaLabel} b={c.cta2Label} dark />
        </section>
      )
    case 'image':
      return (
        <figure className="zp-figure">
          {c.image ? <img src={mediaUrl(c.image)} alt="" /> : <span className="zp-figure__none">Choose an image</span>}
          {c.caption && <figcaption>{c.caption}</figcaption>}
        </figure>
      )
    case 'quote': {
      const initials = c.name
        .split(/\s+/)
        .map((p) => p[0])
        .slice(0, 2)
        .join('')
      return (
        <figure className="zp-quote">
          <blockquote>{c.body ? `“${c.body}”` : empty}</blockquote>
          {(c.name || c.role) && (
            <figcaption>
              <span className="zp-quote__avatar">{initials}</span>
              <span>
                <strong>{c.name}</strong>
                <small>{c.role}</small>
              </span>
            </figcaption>
          )}
        </figure>
      )
    }
  }
}

export function PagePreview({ page, lang, selected, onSelect, device, full }: { page: SitePage; lang: Lang; selected: string | null; onSelect: (id: string) => void; device: 'desktop' | 'mobile'; full?: boolean }) {
  const scroller = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const box = scroller.current
    const el = box?.querySelector<HTMLElement>(`[data-block="${selected}"]`)
    if (box && el) box.scrollTo({ top: Math.max(el.offsetTop - 56, 0), behavior: 'smooth' })
  }, [selected])

  const onKey = (e: KeyboardEvent, id: string) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onSelect(id)
    }
  }

  return (
    <div className={cx('zp-frame', device === 'mobile' && 'zp-frame--mobile', full && 'zp-frame--full')}>
      <div className="tracker__bar zp-frame__bar" aria-hidden="true">
        <i />
        <i />
        <i />
        <span>zawatu.com/{lang === 'fr' ? 'fr/' : ''}{page.path}</span>
      </div>
      <div className="zp-scroll" ref={scroller}>
        <div className="zp-page">
          <div className="zp-nav" aria-hidden="true">
            <Logo height={14} />
            <span className="zp-nav__links">
              <i />
              <i />
              <i />
              <i />
            </span>
            <span className="zp-nav__cta" />
          </div>
          {page.sections.map((b) =>
            b.visible ? (
              <div
                key={b.id}
                data-block={b.id}
                role="button"
                tabIndex={0}
                aria-label={`Edit ${BLOCK_META[b.type].label} section`}
                aria-pressed={selected === b.id}
                className={cx('zp-block', selected === b.id && 'is-selected')}
                onClick={() => onSelect(b.id)}
                onKeyDown={(e) => onKey(e, b.id)}
              >
                <span className="zp-block__tag">
                  <Icon name={BLOCK_META[b.type].icon} size={11} />
                  {BLOCK_META[b.type].label}
                </span>
                <BlockView block={b} lang={lang} />
              </div>
            ) : (
              <div key={b.id} data-block={b.id} className="zp-hidden">
                <Icon name="eye-off" size={13} />
                Hidden: {BLOCK_META[b.type].label}
              </div>
            ),
          )}
          <div className="zp-footer" aria-hidden="true">
            <Logo height={12} />
            <span />
            <span />
          </div>
        </div>
      </div>
    </div>
  )
}
