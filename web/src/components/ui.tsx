import type { AnchorHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router'
import type { Status } from '../content/types'
import { useLocalePath, useT } from '../i18n/lang'
import { ExternalIcon, HoverArrow } from './Icons'

const cx = (...names: (string | false | null | undefined)[]) => names.filter(Boolean).join(' ')
export { cx }

/** Link to a page in the current language. `to` is relative (`zaf/`, `blog/x/`, `zaf/#map`). */
export function L({
  to,
  className,
  children,
  ...rest
}: { to: string; className?: string; children: ReactNode } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'>) {
  const path = useLocalePath()
  return (
    <Link to={path(to)} className={className} {...rest}>
      {children}
    </Link>
  )
}

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'lime' | 'light' | 'dark' | 'ghost-dark'

/** Pill button that links to an internal page or an external URL. */
export function Button({
  to,
  href,
  variant = 'primary',
  children,
  className,
  arrow = true,
}: {
  to?: string
  href?: string
  variant?: ButtonVariant
  children: ReactNode
  className?: string
  arrow?: boolean
}) {
  const classes = cx('btn', `btn--${variant}`, className)
  const inner = (
    <>
      <span>{children}</span>
      {arrow && <HoverArrow />}
    </>
  )
  if (href) {
    const external = /^https?:/.test(href)
    return (
      <a className={classes} href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
        {inner}
      </a>
    )
  }
  return (
    <L to={to ?? ''} className={classes}>
      {inner}
    </L>
  )
}

/** Text link with the Stripe-style animated arrow. */
export function TextLink({ to, href, children, className }: { to?: string; href?: string; children: ReactNode; className?: string }) {
  if (href) {
    const external = /^https?:/.test(href)
    return (
      <a
        className={cx('text-link', className)}
        href={href}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        {children}
        {external ? <ExternalIcon className="text-link__ext" /> : <HoverArrow />}
      </a>
    )
  }
  return (
    <L to={to ?? ''} className={cx('text-link', className)}>
      {children}
      <HoverArrow />
    </L>
  )
}

export function Container({ children, className, narrow }: { children: ReactNode; className?: string; narrow?: boolean }) {
  return <div className={cx('container', narrow && 'container--narrow', className)}>{children}</div>
}

export function Section({
  children,
  tone = 'default',
  className,
  id,
  labelledBy,
}: {
  children: ReactNode
  tone?: 'default' | 'soft' | 'white' | 'dark'
  className?: string
  id?: string
  labelledBy?: string
}) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={cx('section', `section--${tone}`, className)}>
      <Container>{children}</Container>
    </section>
  )
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cx('eyebrow', className)}>{children}</p>
}

export function SectionHeader({
  eyebrow,
  title,
  intro,
  id,
  align = 'left',
  children,
}: {
  eyebrow?: ReactNode
  title: ReactNode
  intro?: ReactNode
  id?: string
  align?: 'left' | 'center'
  children?: ReactNode
}) {
  return (
    <header className={cx('section-header', align === 'center' && 'section-header--center')}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h2 id={id} className="section-header__title">
        {typeof title === 'string' ? withEm(title) : title}
      </h2>
      {intro && <p className="section-header__intro">{intro}</p>}
      {children}
    </header>
  )
}

export function StatusBadge({ status, className }: { status: Status; className?: string }) {
  const t = useT()
  return (
    <span className={cx('status', `status--${status}`, className)}>
      <span className="status__dot" aria-hidden="true" />
      {t.status[status]}
    </span>
  )
}

/** Accessible scrollable table; the first cell of each row is a row header. */
export function DataTable({ head, rows, label }: { head: string[]; rows: string[][]; label: string }) {
  return (
    <div className="table-wrap" tabIndex={0} role="region" aria-label={label}>
      <table className="table">
        <thead>
          <tr>
            {head.map((h, i) => (
              <th key={i} scope="col">
                {renderInline(h)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, r) => (
            <tr key={r}>
              {row.map((cell, c) =>
                c === 0 ? (
                  <th key={c} scope="row">
                    {renderInline(cell)}
                  </th>
                ) : (
                  <td key={c}>{renderInline(cell)}</td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** Renders `*phrase*` as the sage-accented key phrase of a display heading. */
export function withEm(text: string): ReactNode {
  if (!text.includes('*')) return text
  return text.split(/(\*[^*]+\*)/g).map((part, i) =>
    part.length > 2 && part.startsWith('*') && part.endsWith('*') ? <em key={i}>{part.slice(1, -1)}</em> : part,
  )
}

/** Removes emphasis markers for plain-text uses (titles, search, metadata). */
export const plain = (text: string) => text.replace(/\*/g, '')

/** Renders `**bold**` segments; everything else stays plain text. */
export function renderInline(text: string): ReactNode {
  if (!text.includes('**')) return text
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') ? <strong key={i}>{part.slice(2, -2)}</strong> : part,
  )
}

export function Callout({ children, tone = 'note' }: { children: ReactNode; tone?: 'note' | 'info' }) {
  return <aside className={cx('callout', `callout--${tone}`)}>{children}</aside>
}
