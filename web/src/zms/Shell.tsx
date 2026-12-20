import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { Logo, Symbol } from '../components/Logo'
import { useAlert } from './alert'
import { signOut, useSession } from './auth'
import { useStore } from './store'
import type { ZmsState } from './types'
import { Btn, cx, Icon, siteUrl } from './ui'

interface NavLeaf {
  to: string
  label: string
  icon: string
  end?: boolean
  count?: number
}

interface NavGroup {
  id: string
  label: string
  icon: string
  /** Paths that belong to the group, for its active state. */
  match: string[]
  children: NavLeaf[]
}

type NavNode = NavLeaf | NavGroup
const isGroup = (n: NavNode): n is NavGroup => 'children' in n

const SIDEBAR_KEY = 'zms:sidebar'

/** Signs out after a confirmation, then reports it. */
export function useSignOut() {
  const alert = useAlert()
  const navigate = useNavigate()
  return useCallback(async () => {
    if (!(await alert.confirm({ title: 'Sign out?', text: 'You will need your email and password to come back.', confirmText: 'Yes, sign out' }))) return
    signOut()
    navigate('/zms/login/', { replace: true })
    void alert.success('Signed out', 'See you soon.')
  }, [alert, navigate])
}

export function Shell() {
  const { state, storageError } = useStore()
  const session = useSession()
  const location = useLocation()
  const logout = useSignOut()
  const [drawer, setDrawer] = useState(false)
  const [collapsed, setCollapsed] = useState(() => typeof localStorage !== 'undefined' && localStorage.getItem(SIDEBAR_KEY) === 'collapsed')

  useEffect(() => {
    setDrawer(false)
    // Newer browsers return a promise from scrollTo, so it must not be the effect's return value.
    window.scrollTo(0, 0)
  }, [location.pathname])

  const toggleSidebar = () => {
    if (window.matchMedia('(max-width: 960px)').matches) {
      setDrawer((d) => !d)
      return
    }
    setCollapsed((c) => {
      localStorage.setItem(SIDEBAR_KEY, c ? 'open' : 'collapsed')
      return !c
    })
  }

  const pending = state.comments.filter((c) => c.status === 'pending').length
  const sections: { label?: string; items: NavNode[] }[] = [
    { items: [{ to: '/zms/', label: 'Overview', icon: 'home', end: true }] },
    {
      label: 'Content',
      items: [
        {
          id: 'pages',
          label: 'Pages',
          icon: 'file',
          match: ['/zms/pages/'],
          children: state.pages.map((p) => ({ to: `/zms/pages/${p.id}/`, label: p.title.en, icon: p.id === 'home' ? 'home' : 'file' })),
        },
        { to: '/zms/about/', label: 'About', icon: 'user' },
        {
          id: 'journal',
          label: 'Journal',
          icon: 'edit-2',
          match: ['/zms/journal/', '/zms/comments/'],
          children: [
            { to: '/zms/journal/', label: 'Articles', icon: 'file-text' },
            { to: '/zms/comments/', label: 'Comments', icon: 'message-circle', count: pending || undefined },
          ],
        },
        { to: '/zms/zaf/', label: 'ZAF library', icon: 'book' },
        { to: '/zms/expertise/', label: 'Expertise', icon: 'briefcase' },
      ],
    },
    {
      label: 'Audience',
      items: [
        {
          id: 'visitors',
          label: 'Visitors',
          icon: 'bar-chart-2',
          match: ['/zms/visitors/'],
          children: [
            { to: '/zms/visitors/', label: 'Visitors', icon: 'users', end: true },
            { to: '/zms/visitors/page-views/', label: 'Page views', icon: 'eye' },
            { to: '/zms/visitors/countries/', label: 'Countries', icon: 'globe' },
            { to: '/zms/visitors/people/', label: 'People with an email', icon: 'mail' },
          ],
        },
      ],
    },
    {
      label: 'Site',
      items: [{ to: '/zms/settings/', label: 'Settings', icon: 'settings' }],
    },
  ]

  const name = session?.name ?? state.settings.account.name
  const initials = name
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return (
    <div className={cx('zms-shell', collapsed && 'is-collapsed', drawer && 'is-menu-open')}>
      <aside className="zms-side" aria-label="ZMS">
        <div className="zms-side__brand">
          <NavLink to="/zms/" className="zms-brand" aria-label="ZMS overview">
            <span className="zms-brand__full">
              <Logo height={24} />
            </span>
            <span className="zms-brand__mark">
              <Symbol size={24} />
            </span>
            <span className="zms-brand__tag">ZMS</span>
          </NavLink>
          <button type="button" className="z-iconbtn zms-side__close" onClick={() => setDrawer(false)} aria-label="Close menu">
            <Icon name="x" size={18} />
          </button>
        </div>
        <nav className="zms-nav">
          {sections.map((section, i) => (
            <div key={i} className="zms-nav__group">
              {section.label && <p className="zms-nav__label">{section.label}</p>}
              <ul>
                {section.items.map((item) => (
                  <li key={isGroup(item) ? item.id : item.to}>{isGroup(item) ? <Group group={item} collapsed={collapsed} /> : <Leaf item={item} collapsed={collapsed} />}</li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <div className="zms-side__foot">
          <a className="zms-nav__link" href={siteUrl('')} target="_blank" rel="noopener noreferrer" data-tip="View zawatu.com">
            <Icon name="external-link" size={17} />
            <span className="zms-nav__text">View zawatu.com</span>
          </a>
          <div className="zms-account">
            <span className="zms-avatar" aria-hidden="true">
              {initials}
            </span>
            <span className="zms-account__text">
              <strong>{name}</strong>
              <span>{session?.email}</span>
            </span>
            <button type="button" className="z-iconbtn zms-account__out" onClick={logout} aria-label="Sign out" title="Sign out">
              <Icon name="log-out" size={16} />
            </button>
          </div>
        </div>
      </aside>
      <button type="button" className="zms-scrim" aria-label="Close menu" tabIndex={-1} onClick={() => setDrawer(false)} />

      <div className="zms-body">
        <header className="zms-top">
          <button type="button" className="z-iconbtn zms-top__toggle" onClick={toggleSidebar} aria-label={collapsed ? 'Expand the sidebar' : 'Collapse the sidebar'} title={collapsed ? 'Expand the sidebar' : 'Collapse the sidebar'} aria-expanded={!collapsed}>
            <Icon name="sidebar" size={19} />
          </button>
          <span className="zms-top__sep" aria-hidden="true" />
          <Crumbs state={state} />
          <div className="zms-top__actions">
            <GlobalSearch />
            <FullscreenButton />
            <NewMenu />
          </div>
        </header>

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

function Leaf({ item, collapsed, nested }: { item: NavLeaf; collapsed: boolean; nested?: boolean }) {
  return (
    <NavLink to={item.to} end={item.end} className={({ isActive }) => cx('zms-nav__link', nested && 'zms-nav__link--child', isActive && 'is-active')} data-tip={collapsed ? item.label : undefined} aria-label={collapsed ? item.label : undefined}>
      <Icon name={item.icon} size={nested ? 15 : 17} />
      <span className="zms-nav__text">{item.label}</span>
      {item.count != null && <span className="zms-nav__count">{item.count}</span>}
    </NavLink>
  )
}

/** A dropdown in the sidebar. Collapsed, it opens as a small menu beside the icon. */
function Group({ group, collapsed }: { group: NavGroup; collapsed: boolean }) {
  const { pathname } = useLocation()
  const inside = group.match.some((m) => pathname.startsWith(m))
  const [open, setOpen] = useState(inside)
  const [flyout, setFlyout] = useState<DOMRect | null>(null)
  const button = useRef<HTMLButtonElement>(null)
  const count = group.children.reduce((n, c) => n + (c.count ?? 0), 0)

  useEffect(() => {
    if (inside) setOpen(true)
    setFlyout(null)
  }, [pathname, inside])

  useEffect(() => {
    if (!flyout) return
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !(e.target as Element).closest?.('.zms-flyout, .zms-nav__parent')) setFlyout(null)
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', close)
    }
  }, [flyout])

  return (
    <>
      <button
        ref={button}
        type="button"
        className={cx('zms-nav__link zms-nav__parent', inside && 'is-inside', open && !collapsed && 'is-open')}
        aria-expanded={collapsed ? !!flyout : open}
        data-tip={collapsed && !flyout ? group.label : undefined}
        aria-label={collapsed ? group.label : undefined}
        onClick={() => (collapsed ? setFlyout((f) => (f ? null : button.current!.getBoundingClientRect())) : setOpen((o) => !o))}
      >
        <Icon name={group.icon} size={17} />
        <span className="zms-nav__text">{group.label}</span>
        {count > 0 && (collapsed || !open) && <span className="zms-nav__count">{count}</span>}
        <Icon name="chevron-right" size={15} className="zms-nav__chevron" />
      </button>
      {open && !collapsed && (
        <ul className="zms-nav__children">
          {group.children.map((c) => (
            <li key={c.to}>
              <Leaf item={c} collapsed={false} nested />
            </li>
          ))}
        </ul>
      )}
      {collapsed &&
        flyout &&
        createPortal(
          <div className="zms-flyout" style={{ top: flyout.top, left: flyout.right + 10 }} role="menu" aria-label={group.label}>
            <p className="zms-flyout__title">{group.label}</p>
            {group.children.map((c) => (
              <NavLink key={c.to} to={c.to} end={c.end} role="menuitem" className={({ isActive }) => cx('zms-flyout__link', isActive && 'is-active')}>
                <Icon name={c.icon} size={15} />
                <span>{c.label}</span>
                {c.count != null && <span className="zms-nav__count">{c.count}</span>}
              </NavLink>
            ))}
          </div>,
          document.body,
        )}
    </>
  )
}

interface Crumb {
  label: string
  to?: string
}

/** The name of the current page, with its parent section. */
function crumbsFor(pathname: string, search: string, state: ZmsState): Crumb[] {
  const parts = pathname.replace(/^\/zms\/?/, '').split('/').filter(Boolean)
  const [a, b, c] = parts
  const tab = new URLSearchParams(search).get('tab')
  switch (a) {
    case undefined:
      return [{ label: 'Overview' }]
    case 'pages':
      return [{ label: 'Pages' }, { label: state.pages.find((p) => p.id === b)?.title.en ?? 'Page' }]
    case 'about':
      return [{ label: 'About' }]
    case 'journal':
      if (!b) return [{ label: 'Journal' }, { label: 'Articles' }]
      return [{ label: 'Journal' }, { label: 'Articles', to: '/zms/journal/' }, { label: b === 'new' ? 'New article' : state.articles.find((x) => x.id === b)?.title.en || 'Article' }]
    case 'comments':
      return [{ label: 'Journal' }, { label: 'Comments' }]
    case 'zaf': {
      const root = { label: 'ZAF library', to: '/zms/zaf/' }
      if (b === 'sections') {
        const book = state.books.find((x) => x.sections.some((sec) => sec.id === c))
        return book ? [root, { label: `Book ${book.roman}`, to: `/zms/zaf/books/${book.slug}/` }, { label: c! }] : [root, { label: 'New section' }]
      }
      if (b === 'books') {
        const book = state.books.find((x) => x.slug === c)
        return [root, { label: c === 'new' ? 'New book' : book ? `Book ${book.roman} · ${book.title.en}` : 'Book' }]
      }
      if (b === 'releases') return [root, { label: 'Releases', to: '/zms/zaf/?tab=releases' }, { label: c === 'new' ? 'New release' : `Release ${state.releases.find((r) => r.id === c)?.version ?? ''}`.trim() }]
      return tab === 'releases' ? [{ label: 'ZAF library', to: '/zms/zaf/' }, { label: 'Releases' }] : [{ label: 'ZAF library' }]
    }
    case 'expertise':
      return b ? [{ label: 'Expertise', to: '/zms/expertise/' }, { label: b === 'new' ? 'New area' : state.services.find((s) => s.slug === b)?.title.en ?? 'Area' }] : [{ label: 'Expertise' }]
    case 'visitors': {
      const names: Record<string, string> = { 'page-views': 'Page views', countries: 'Countries', people: 'People with an email' }
      return b ? [{ label: 'Visitors', to: '/zms/visitors/' }, { label: names[b] ?? 'Visitors' }] : [{ label: 'Visitors' }]
    }
    case 'settings': {
      const names: Record<string, string> = { contact: 'Contact & social', seo: 'Search & sharing', account: 'Account', data: 'Data' }
      return tab && names[tab] ? [{ label: 'Settings', to: '/zms/settings/' }, { label: names[tab] }] : [{ label: 'Settings' }]
    }
    default:
      return [{ label: 'Not found' }]
  }
}

function Crumbs({ state }: { state: ZmsState }) {
  const { pathname, search } = useLocation()
  const crumbs = crumbsFor(pathname, search, state)
  return (
    <nav className="zms-crumbs" aria-label="You are here">
      <ol>
        {crumbs.map((c, i) => {
          const last = i === crumbs.length - 1
          return (
            <li key={`${c.label}-${i}`} className={cx(last && 'is-current')}>
              {c.to && !last ? <Link to={c.to}>{c.label}</Link> : <span aria-current={last ? 'page' : undefined}>{c.label}</span>}
              {!last && <Icon name="chevron-right" size={14} />}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

/** Enters or leaves the browser's full-screen mode. */
function FullscreenButton() {
  const [full, setFull] = useState(false)
  useEffect(() => {
    const update = () => setFull(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', update)
    return () => document.removeEventListener('fullscreenchange', update)
  }, [])
  if (typeof document !== 'undefined' && !document.fullscreenEnabled) return null
  const label = full ? 'Exit full screen' : 'Full screen'
  return (
    <button
      type="button"
      className="z-iconbtn zms-top__full"
      aria-label={label}
      title={label}
      aria-pressed={full}
      onClick={() => {
        if (document.fullscreenElement) void document.exitFullscreen()
        else void document.documentElement.requestFullscreen().catch(() => {})
      }}
    >
      <Icon name={full ? 'minimize' : 'maximize'} size={18} />
    </button>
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
  const items: [string, string, string, string][] = [
    ['edit-2', 'Journal article', 'Write and schedule a post', '/zms/journal/new/'],
    ['book', 'ZAF section', 'Add a section to a book', '/zms/zaf/sections/new/'],
    ['tag', 'ZAF release', 'Record a new library version', '/zms/zaf/releases/new/'],
    ['folder', 'ZAF book', 'Start a new book', '/zms/zaf/books/new/'],
    ['briefcase', 'Expertise area', 'A new practice area', '/zms/expertise/new/'],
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

interface SearchHit {
  key: string
  kind: string
  icon: string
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
      for (const s of b.sections) if (match(s.id, s.title.en, s.title.fr)) out.push({ key: `s-${s.id}`, kind: 'ZAF section', icon: 'book', title: s.title.en, meta: s.id, to: `/zms/zaf/sections/${s.id}/` })
    for (const s of state.services) if (match(s.title.en, s.title.fr)) out.push({ key: `e-${s.slug}`, kind: 'Expertise', icon: 'briefcase', title: s.title.en, meta: `services/${s.slug}/`, to: `/zms/expertise/${s.slug}/` })
    for (const c of state.comments) if (match(c.name, c.email, c.text)) out.push({ key: `c-${c.id}`, kind: 'Comment', icon: 'message-circle', title: c.name, meta: c.text.slice(0, 60), to: `/zms/comments/?comment=${c.id}` })
    for (const b of state.books) if (match(b.title.en, b.title.fr, `book ${b.roman}`)) out.push({ key: `b-${b.slug}`, kind: 'ZAF book', icon: 'folder', title: `Book ${b.roman} · ${b.title.en}`, meta: `${b.sections.length} sections`, to: `/zms/zaf/books/${b.slug}/` })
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
          placeholder="Search…"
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
