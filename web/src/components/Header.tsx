import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { books, draftedCount, isReadable, library, totalSections } from '../content/zaf'
import { localePath, otherLang, pagePath, useLang, useLocalePath, useT } from '../i18n/lang'
import { ChevronDown, CloseIcon, MenuIcon, SearchIcon, ServiceGlyph } from './Icons'
import { Logo } from './Logo'
import { useSearch, useShortcutLabel } from './search/SearchContext'
import { Button, L, cx } from './ui'

type MenuKey = 'expertise' | 'zaf'
const MENUS: MenuKey[] = ['expertise', 'zaf']
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

export function Header() {
  const t = useT()
  const lang = useLang()
  const path = useLocalePath()
  const { pathname } = useLocation()
  const { setOpen: openSearch } = useSearch()
  const shortcut = useShortcutLabel()
  // Pages that open with the animated gradient hero get a transparent bar at the top.

  const [scrolled, setScrolled] = useState(false)
  const [mobile, setMobile] = useState(false)
  const [menu, setMenu] = useState<MenuKey | null>(null)
  const [shown, setShown] = useState<MenuKey>('expertise')
  const [geom, setGeom] = useState({ left: 0, width: 0, height: 0 })
  const [instant, setInstant] = useState(true)

  const barRef = useRef<HTMLDivElement>(null)
  const triggers = useRef<Partial<Record<MenuKey, HTMLButtonElement | null>>>({})
  const panels = useRef<Partial<Record<MenuKey, HTMLDivElement | null>>>({})
  const previous = useRef<MenuKey | null>(null)
  const closeTimer = useRef<number | undefined>(undefined)

  // Close menus after navigation.
  useEffect(() => {
    setMenu(null)
    setMobile(false)
  }, [pathname])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Measure the active panel and move the shared dropdown under its trigger.
  useIsoLayoutEffect(() => {
    if (!menu) {
      previous.current = null
      return
    }
    setShown(menu)
    const bar = barRef.current
    const trigger = triggers.current[menu]
    const panel = panels.current[menu]
    if (!bar || !trigger || !panel) return
    const b = bar.getBoundingClientRect()
    const r = trigger.getBoundingClientRect()
    const width = panel.offsetWidth
    const height = panel.offsetHeight
    const center = r.left + r.width / 2 - b.left
    const left = Math.max(0, Math.min(center - width / 2, b.width - width))
    setInstant(previous.current === null)
    setGeom({ left, width, height })
    previous.current = menu
  }, [menu])

  useEffect(() => {
    if (!menu) return
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        triggers.current[menu]?.focus()
        setMenu(null)
      }
    }
    const onPointer = (e: PointerEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) setMenu(null)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [menu])

  useEffect(() => {
    document.body.classList.toggle('is-locked', mobile)
    if (!mobile) return
    const onKey = (e: globalThis.KeyboardEvent) => e.key === 'Escape' && setMobile(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [mobile])

  const open = (key: MenuKey | null) => {
    window.clearTimeout(closeTimer.current)
    setMenu(key)
  }
  const scheduleClose = () => {
    window.clearTimeout(closeTimer.current)
    closeTimer.current = window.setTimeout(() => setMenu(null), 160)
  }
  const keepOpen = () => window.clearTimeout(closeTimer.current)

  const onTriggerKey = (key: MenuKey) => (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      open(key)
      window.requestAnimationFrame(() => panels.current[key]?.querySelector<HTMLElement>('a')?.focus())
    }
  }

  const activeIndex = MENUS.indexOf(shown)
  const section = (prefix: string) => pagePath(pathname).startsWith(prefix)
  // Every page opens on the gradient hero, so the bar is see-through until the page scrolls.
  const transparent = !scrolled && !mobile && !menu
  const other = otherLang(lang)

  return (
    <header className={cx('site-header', transparent && 'is-transparent', scrolled && 'is-scrolled', menu && 'is-menu-open')}>
      <div ref={barRef} className="container site-header__bar">
        <Link to={path('')} className="site-header__brand" aria-label="Zawatu — home">
          <Logo height={25} />
        </Link>

        <nav className="nav" aria-label={t.nav.primary} onMouseLeave={scheduleClose}>
          <ul className="nav__list">
            {MENUS.map((key) => (
              <li key={key}>
                <button
                  ref={(el) => {
                    triggers.current[key] = el
                  }}
                  id={`trigger-${key}`}
                  type="button"
                  className={cx('nav__link', section(key === 'expertise' ? 'services' : 'zaf') && 'is-active')}
                  aria-expanded={menu === key}
                  aria-controls={`menu-${key}`}
                  onMouseEnter={() => open(key)}
                  onClick={() => open(menu === key ? null : key)}
                  onKeyDown={onTriggerKey(key)}
                >
                  {key === 'expertise' ? t.nav.expertise : t.nav.zaf}
                  <ChevronDown className="nav__chevron" />
                </button>
              </li>
            ))}
            {(
              [
                ['approach/', t.nav.approach],
                ['blog/', t.nav.journal],
                ['about/', t.nav.about],
              ] as const
            ).map(([to, label]) => (
              <li key={to}>
                <NavLink to={path(to)} className="nav__link" onMouseEnter={() => open(null)}>
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>

          <div
            className={cx('dropdown', menu && 'is-open', instant && 'is-instant')}
            style={{ '--dd-x': `${geom.left}px`, '--dd-w': `${geom.width}px`, '--dd-h': `${geom.height}px` } as CSSProperties}
            onMouseEnter={keepOpen}
          >
            <div className="dropdown__card">
              {MENUS.map((key, i) => (
                <div
                  key={key}
                  ref={(el) => {
                    panels.current[key] = el
                  }}
                  id={`menu-${key}`}
                  className={cx('dropdown__panel', `dropdown__panel--${key}`, i === activeIndex ? 'is-active' : i < activeIndex ? 'is-before' : 'is-after')}
                  aria-hidden={!menu || shown !== key}
                  inert={!menu || shown !== key}
                >
                  {key === 'expertise' ? <ExpertiseMenu /> : <ZafMenu />}
                </div>
              ))}
            </div>
          </div>
        </nav>

        <div className="site-header__actions">
          <button type="button" className="search-trigger" onClick={() => openSearch(true)} aria-label={t.search.label}>
            <SearchIcon size={16} />
            <span className="search-trigger__label">{t.nav.search}</span>
            <kbd className="search-trigger__kbd">{shortcut}</kbd>
          </button>
          <Button to="contact/" className="site-header__cta">
            {t.nav.talk}
          </Button>
          <button type="button" className="menu-toggle" aria-expanded={mobile} aria-controls="mobile-menu" onClick={() => setMobile((v) => !v)}>
            {mobile ? <CloseIcon /> : <MenuIcon />}
            <span className="sr-only">{mobile ? t.nav.close : t.nav.menu}</span>
          </button>
        </div>
      </div>

      <div id="mobile-menu" className="mobile-menu" hidden={!mobile}>
        <div className="container">
          <p className="mobile-menu__heading">{t.nav.expertise}</p>
          <ul className="mobile-menu__list">
            {t.services.map((s) => (
              <li key={s.slug}>
                <L to={`services/${s.slug}/`}>
                  <ServiceGlyph kind={s.icon} size={18} /> {s.title}
                </L>
              </li>
            ))}
            <li>
              <L to="consultation/">{t.review.title}</L>
            </li>
          </ul>
          <p className="mobile-menu__heading">{t.nav.zaf}</p>
          <ul className="mobile-menu__list">
            {t.nav.zafMenu.items.map((item) => (
              <li key={item.to}>
                <L to={item.to}>{item.title}</L>
              </li>
            ))}
          </ul>
          <ul className="mobile-menu__list mobile-menu__list--main">
            <li>
              <L to="approach/">{t.nav.approach}</L>
            </li>
            <li>
              <L to="blog/">{t.nav.journal}</L>
            </li>
            <li>
              <L to="about/">{t.nav.about}</L>
            </li>
            <li>
              <L to="contact/">{t.nav.contact}</L>
            </li>
          </ul>
          <div className="mobile-menu__actions">
            <Button to="contact/">{t.nav.talk}</Button>
            <Link to={localePath(other, pagePath(pathname))} className="btn btn--secondary" hrefLang={other} lang={other}>
              {t.nav.switchTo}
            </Link>
          </div>
        </div>
      </div>
    </header>
  )
}

function ExpertiseMenu() {
  const t = useT()
  const m = t.nav.expertiseMenu
  return (
    <div className="ddp">
      <div className="ddp__main">
        <p className="ddp__heading">{m.heading}</p>
        <ul className="ddp__grid">
          {t.services.map((s) => (
            <li key={s.slug}>
              <L to={`services/${s.slug}/`} className="ddp__item">
                <span className="ddp__icon">
                  <ServiceGlyph kind={s.icon} size={18} />
                </span>
                <span>
                  <span className="ddp__title">{s.title}</span>
                  <span className="ddp__desc">{s.desc}</span>
                </span>
              </L>
            </li>
          ))}
        </ul>
      </div>
      <div className="ddp__foot">
        <L to="consultation/" className="ddp__foot-item">
          <span className="ddp__foot-title">{m.reviewTitle}</span>
          <span className="ddp__foot-desc">{m.reviewDesc}</span>
        </L>
        <L to="services/" className="ddp__foot-link">
          {m.all} →
        </L>
      </div>
    </div>
  )
}

function ZafMenu() {
  const t = useT()
  const lang = useLang()
  const bookOne = books[0]!
  const done = bookOne.sections.filter(isReadable).length
  return (
    <div className="ddp">
      <div className="ddp__cols">
        <div className="ddp__main">
          <p className="ddp__heading">{t.nav.zafMenu.heading}</p>
          <ul className="ddp__list">
            {t.nav.zafMenu.items.map((item) => (
              <li key={item.to}>
                <L to={item.to} className="ddp__item ddp__item--plain">
                  <span>
                    <span className="ddp__title">{item.title}</span>
                    <span className="ddp__desc">{item.desc}</span>
                  </span>
                </L>
              </li>
            ))}
          </ul>
        </div>
        <L to="zaf/books/book-i/" className="ddp__feature">
          <span className="ddp__feature-tag">ZAF · v{library.version}</span>
          <span className="ddp__feature-title">
            {t.zaf.book} I · {bookOne.title[lang]}
          </span>
          <span className="ddp__feature-bar" aria-hidden="true">
            <span style={{ width: `${(done / bookOne.sections.length) * 100}%` }} />
          </span>
          <span className="ddp__feature-meta">{t.zaf.progressLabel(draftedCount, totalSections)}</span>
          <span className="ddp__feature-cta">{t.zaf.openBookOne} →</span>
        </L>
      </div>
      <div className="ddp__foot">
        <L to="zaf/changelog/" className="ddp__foot-link">
          {t.zaf.releaseHistory} →
        </L>
        <L to="zaf/governance/" className="ddp__foot-link">
          {t.zaf.publicationRules} →
        </L>
      </div>
    </div>
  )
}
