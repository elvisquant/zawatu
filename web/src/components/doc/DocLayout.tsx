import type { ReactNode } from 'react'
import { useT } from '../../i18n/lang'
import { StripeGradient } from '../StripeGradient'
import { L, cx } from '../ui'
import { OnThisPage, type TocItem } from './OnThisPage'

/** Three-column documentation layout: navigation · article · on-this-page. */
export function DocLayout({ nav, toc, children }: { nav?: ReactNode; toc: TocItem[]; children: ReactNode }) {
  const t = useT()
  return (
    <>
      <div className={cx('container', 'doc', !nav && 'doc--no-nav')}>
        {nav && <aside className="doc__nav">{nav}</aside>}
        <div className="doc__main">
          {toc.length > 0 && (
            <details className="doc__toc-mobile">
              <summary>{t.zaf.inThisSection}</summary>
              <ol>
                {toc.map((item) => (
                  <li key={item.id}>
                    <a href={`#${item.id}`}>{item.text}</a>
                  </li>
                ))}
              </ol>
            </details>
          )}
          <article id="doc-article" className="doc__article">
            {children}
          </article>
        </div>
        <aside className="doc__toc">
          <OnThisPage items={toc} title={t.zaf.inThisSection} />
        </aside>
      </div>
    </>
  )
}

export interface DocNavItem {
  key: string
  number: string
  title: string
  to: string
  current?: boolean
  muted?: boolean
}

export function DocNav({ label, home, items }: { label: string; home: { to: string; label: string }; items: DocNavItem[] }) {
  return (
    <nav className="docnav" aria-label={label}>
      <L to={home.to} className="docnav__home">
        ← {home.label}
      </L>
      <ol className="docnav__list">
        {items.map((item) => (
          <li key={item.key}>
            <L
              to={item.to}
              className={cx('docnav__link', item.current && 'is-current', item.muted && 'is-muted')}
              aria-current={item.current ? 'page' : undefined}
            >
              <span className="docnav__num">{item.number}</span>
              <span>{item.title}</span>
            </L>
          </li>
        ))}
      </ol>
    </nav>
  )
}

export interface PagerLink {
  to: string
  label: string
  title: string
}

export function Pager({ prev, next, extra }: { prev?: PagerLink; next?: PagerLink; extra?: ReactNode }) {
  return (
    <nav className="pager" aria-label="Pagination">
      <div className="pager__cards">
        {prev ? (
          <L to={prev.to} className="pager__card">
            <span className="pager__label">← {prev.label}</span>
            <span className="pager__title">{prev.title}</span>
          </L>
        ) : (
          <span />
        )}
        {next && (
          <L to={next.to} className="pager__card pager__card--next">
            <span className="pager__label">{next.label} →</span>
            <span className="pager__title">{next.title}</span>
          </L>
        )}
      </div>
      {extra && <div className="pager__extra">{extra}</div>}
    </nav>
  )
}

/** Compact hero above long-form documents, on the same animated gradient band as the other pages. */
export function DocHero({ crumbs, eyebrow, title, subtitle, meta }: { crumbs: { to: string; label: string }[]; eyebrow: string; title: string; subtitle?: string; meta?: ReactNode }) {
  return (
    <section className="g-hero g-hero--doc">
      <div className="s-hero__band g-hero__band" aria-hidden="true">
        <StripeGradient className="s-hero__canvas" />
      </div>
      <div className="container">
        <nav className="crumbs" aria-label="Breadcrumb">
          <ol>
            {crumbs.map((c) => (
              <li key={c.to}>
                <L to={c.to}>{c.label}</L>
              </li>
            ))}
          </ol>
        </nav>
        <p className="s-eyebrow">{eyebrow}</p>
        <h1 className="g-hero__title doc-hero__title">{title}</h1>
        {subtitle && <p className="g-hero__intro doc-hero__subtitle">{subtitle}</p>}
        {meta && <div className="doc-hero__meta">{meta}</div>}
      </div>
    </section>
  )
}
