import { useEffect, useMemo, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { Logo } from '../components/Logo'
import type { FeatherName } from '../components/FeatherIcon'
import { signOut, useSession } from './auth'
import { useStore } from './store'
import { Btn, cx, Icon, siteUrl } from './ui'

interface NavEntry {
  to: string
  label: string
  icon: FeatherName
  end?: boolean
  count?: number
}

export function Shell() {
  const { state, storageError } = useStore()
  const session = useSession()
  const location = useLocation()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [preview, setPreview] = useState(() => typeof sessionStorage !== 'undefined' && !sessionStorage.getItem('zms:notice'))

  useEffect(() => setMenuOpen(false), [location.pathname])
  useEffect(() => {
    document.querySelector('.zms-main')?.scrollTo?.(0, 0)
    window.scrollTo(0, 0)
  }, [location.pathname])

  const drafts = state.articles.filter((a) => a.status !== 'published').length
  const groups: { label?: string; items: NavEntry[] }[] = [
    { items: [{ to: '/zms/', label: 'Overview', icon: 'home', end: true }] },
    {
      label: 'Content',
      items: [
        { to: '/zms/pages/', label: 'Pages', icon: 'file', count: state.pages.length },
        { to: '/zms/zaf/', label: 'ZAF library', icon: 'book' },
        { to: '/zms/journal/', label: 'Journal', icon: 'edit-2', count: drafts || undefined },
        { to: '/zms/expertise/', label: 'Expertise', icon: 'briefcase' },
      ],
    },
    {
      label: 'Site',
      items: [
        { to: '/zms/media/', label: 'Media', icon: 'image' },
        { to: '/zms/navigation/', label: 'Navigation', icon: 'navigation' },
        { to: '/zms/settings/', label: 'Settings', icon: 'settings' },
      ],
    },
  ]

  const name = session?.name ?? state.settings.account.name
  const initials = name
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  const logout = () => {
    signOut()
    navigate('/zms/login/', { replace: true })
  }

  return (
    <div className={cx('zms-shell', menuOpen && 'is-menu-open')}>
      <aside className="zms-side" aria-label="ZMS">
        <div className="zms-side__brand">
          <NavLink to="/zms/" className="zms-brand" aria-label="ZMS overview">
            <Logo height={24} />
            <span className="zms-brand__tag">ZMS</span>
          </NavLink>
          <button type="button" className="z-iconbtn zms-side__close" onClick={() => setMenuOpen(false)} aria-label="Close menu">
            <Icon name="x" size={18} />
          </button>
        </div>
        <nav className="zms-nav">
          {groups.map((g, i) => (
            <div key={i} className="zms-nav__group">
              {g.label && <p className="zms-nav__label">{g.label}</p>}
              <ul>
                {g.items.map((item) => (
                  <li key={item.to}>
                    <NavLink to={item.to} end={item.end} className={({ isActive }) => cx('zms-nav__link', isActive && 'is-active')}>
                      <Icon name={item.icon} size={17} />
                      <span>{item.label}</span>
                      {item.count != null && <span className="zms-nav__count">{item.count}</span>}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <div className="zms-side__foot">
          <a className="zms-nav__link" href={siteUrl('')} target="_blank" rel="noopener noreferrer">
            <Icon name="external-link" size={17} />
            <span>View zawatu.com</span>
          </a>
          <div className="zms-account">
            <span className="zms-avatar" aria-hidden="true">
              {initials}
            </span>
            <span className="zms-account__text">
              <strong>{name}</strong>
              <span>{session?.email}</span>
            </span>
            <button type="button" className="z-iconbtn" onClick={logout} aria-label="Sign out" title="Sign out">
              <Icon name="log-out" size={16} />
            </button>
          </div>
        </div>
      </aside>
      <button type="button" className="zms-scrim" aria-label="Close menu" tabIndex={-1} onClick={() => setMenuOpen(false)} />

      <div className="zms-body">
        <header className="zms-top">
          <button type="button" className="z-iconbtn zms-top__menu" onClick={() => setMenuOpen(true)} aria-label="Open menu">
            <Icon name="menu" size={19} />
          </button>
          <GlobalSearch />
          <div className="zms-top__actions">
            <Btn variant="ghost" icon="external-link" href={siteUrl('')} className="zms-top__site">
              View site
            </Btn>
            <NewMenu />
            <AccountMenu initials={initials} name={name} onLogout={logout} />
          </div>
        </header>

        {preview && (
          <div className="zms-notice">
            <Icon name="info" size={16} />
            <p>
              <strong>Design preview.</strong> There is no backend yet: changes are saved in this browser only and do not change zawatu.com.
            </p>
            <button
              type="button"
              className="z-iconbtn"
              aria-label="Dismiss"
              onClick={() => {
                sessionStorage.setItem('zms:notice', '1')
                setPreview(false)
              }}
            >
              <Icon name="x" size={15} />
            </button>
          </div>
        )}
        {storageError && (
          <div className="zms-notice zms-notice--warn">
            <Icon name="alert-triangle" size={16} />
            <p>Browser storage is full, so recent changes may not be kept. Export your data from Settings → Data, or remove large uploads.</p>
          </div>
        )}

        <main className="zms-main" id="zms-main">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

function useClickOutside(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && close()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open, close])
  return ref
}

function NewMenu() {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const ref = useClickOutside(open, () => setOpen(false))
  const go = (to: string) => {
    setOpen(false)
    navigate(to)
  }
  const items: [FeatherName, string, string, string][] = [
    ['file', 'Page', 'A new page with sections', '/zms/pages/?new=1'],
    ['edit-2', 'Journal article', 'Write and schedule a post', '/zms/journal/?new=1'],
    ['book', 'ZAF section', 'Add a section to a book', '/zms/zaf/?new=1'],
    ['upload', 'Media', 'Upload an image', '/zms/media/?upload=1'],
  ]
  return (
    <div className="z-menu" ref={ref}>
      <Btn variant="primary" icon="plus" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-haspopup="menu">
        New
      </Btn>
      {open && (
        <div className="z-menu__panel" role="menu">
          {items.map(([icon, title, desc, to]) => (
            <button key={title} type="button" role="menuitem" className="z-menu__item" onClick={() => go(to)}>
              <span className="z-menu__icon">
                <Icon name={icon} size={16} />
              </span>
              <span>
                <strong>{title}</strong>
                <small>{desc}</small>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function AccountMenu({ initials, name, onLogout }: { initials: string; name: string; onLogout: () => void }) {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const ref = useClickOutside(open, () => setOpen(false))
  return (
    <div className="z-menu" ref={ref}>
      <button type="button" className="zms-avatar zms-avatar--btn" onClick={() => setOpen((o) => !o)} aria-label={`Account: ${name}`} aria-expanded={open} aria-haspopup="menu">
        {initials}
      </button>
      {open && (
        <div className="z-menu__panel z-menu__panel--small" role="menu">
          <p className="z-menu__who">{name}</p>
          <button
            type="button"
            role="menuitem"
            className="z-menu__item z-menu__item--compact"
            onClick={() => {
              setOpen(false)
              navigate('/zms/settings/?tab=account')
            }}
          >
            <Icon name="user" size={15} />
            Account settings
          </button>
          <button type="button" role="menuitem" className="z-menu__item z-menu__item--compact" onClick={onLogout}>
            <Icon name="log-out" size={15} />
            Sign out
          </button>
        </div>
      )}
    </div>
  )
}

interface SearchHit {
  key: string
  kind: string
  icon: FeatherName
  title: string
  meta: string
  to: string
}

function GlobalSearch() {
  const { state } = useStore()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const ref = useClickOutside(open, () => setOpen(false))

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        input.current?.focus()
        setOpen(true)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  const hits = useMemo<SearchHit[]>(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    const match = (...texts: string[]) => texts.some((t) => t.toLowerCase().includes(q))
    const out: SearchHit[] = []
    for (const p of state.pages) if (match(p.title.en, p.title.fr, p.path)) out.push({ key: `p-${p.id}`, kind: 'Page', icon: 'file', title: p.title.en, meta: `/${p.path}`, to: `/zms/pages/${p.id}/` })
    for (const a of state.articles) if (match(a.title.en, a.title.fr, a.category)) out.push({ key: `a-${a.id}`, kind: 'Article', icon: 'edit-2', title: a.title.en, meta: a.category, to: `/zms/journal/${a.id}/` })
    for (const b of state.books)
      for (const s of b.sections) if (match(s.id, s.title.en, s.title.fr)) out.push({ key: `s-${s.id}`, kind: 'ZAF section', icon: 'book', title: s.title.en, meta: s.id, to: `/zms/zaf/?book=${b.slug}&section=${s.id}` })
    for (const s of state.services) if (match(s.title.en, s.title.fr)) out.push({ key: `e-${s.slug}`, kind: 'Expertise', icon: 'briefcase', title: s.title.en, meta: `services/${s.slug}/`, to: `/zms/expertise/?edit=${s.slug}` })
    for (const m of state.media) if (match(m.name, m.alt)) out.push({ key: `m-${m.id}`, kind: 'Media', icon: 'image', title: m.name, meta: m.alt, to: `/zms/media/?file=${encodeURIComponent(m.id)}` })
    return out.slice(0, 8)
  }, [query, state])

  const choose = (hit: SearchHit | undefined) => {
    if (!hit) return
    navigate(hit.to)
    setQuery('')
    setOpen(false)
    input.current?.blur()
  }

  return (
    <div className="zms-gsearch" ref={ref}>
      <label className="z-search z-search--top">
        <Icon name="search" size={15} />
        <input
          ref={input}
          type="search"
          value={query}
          placeholder="Search pages, articles, ZAF sections…"
          aria-label="Search ZMS"
          aria-expanded={open && hits.length > 0}
          aria-controls="zms-search-results"
          role="combobox"
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value)
            setActive(0)
            setOpen(true)
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault()
              setActive((a) => Math.min(a + 1, hits.length - 1))
            } else if (e.key === 'ArrowUp') {
              e.preventDefault()
              setActive((a) => Math.max(a - 1, 0))
            } else if (e.key === 'Enter') choose(hits[active])
          }}
        />
        <kbd>Ctrl K</kbd>
      </label>
      {open && query.trim() && (
        <div className="zms-gsearch__panel" id="zms-search-results" role="listbox">
          {hits.length === 0 ? (
            <p className="zms-gsearch__none">No results for “{query}”.</p>
          ) : (
            hits.map((h, i) => (
              <button key={h.key} type="button" role="option" aria-selected={i === active} className={cx('zms-gsearch__hit', i === active && 'is-active')} onMouseEnter={() => setActive(i)} onClick={() => choose(h)}>
                <span className="z-menu__icon">
                  <Icon name={h.icon} size={15} />
                </span>
                <span className="zms-gsearch__text">
                  <strong>{h.title}</strong>
                  <small>{h.meta}</small>
                </span>
                <span className="zms-gsearch__kind">{h.kind}</span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  )
}
