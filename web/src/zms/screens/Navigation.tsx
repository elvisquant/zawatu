import { useMemo, useState } from 'react'
import { Logo } from '../../components/Logo'
import { uid } from '../seed'
import { useStore } from '../store'
import type { L, Lang, NavItem } from '../types'
import { Btn, Card, Icon, IconBtn, Input, LangTabs, PageHead, SaveBar, Toggle, cx, useDraft, useTitle, useToast } from '../ui'

interface NavDraft {
  nav: NavItem[]
  ctaLabel: L<string>
  ctaLink: string
}

const newItem = (): NavItem => ({ id: uid('nav'), label: { en: 'New link', fr: 'Nouveau lien' }, link: '', visible: true, children: [] })

function moveIn<T>(list: T[], i: number, dir: -1 | 1): T[] {
  const j = i + dir
  if (j < 0 || j >= list.length) return list
  const c = [...list]
  ;[c[i], c[j]] = [c[j]!, c[i]!]
  return c
}

export default function Navigation() {
  useTitle('Navigation')
  const { state, commit } = useStore()
  const toast = useToast()
  const saved = useMemo<NavDraft>(() => ({ nav: state.nav, ctaLabel: state.settings.ctaLabel, ctaLink: state.settings.ctaLink }), [state.nav, state.settings.ctaLabel, state.settings.ctaLink])
  const { draft, setDraft, dirty, discard } = useDraft<NavDraft>(saved)
  const [lang, setLang] = useState<Lang>('en')
  const [open, setOpen] = useState<string | null>(null)
  if (!draft) return null

  const setNav = (fn: (n: NavItem[]) => NavItem[]) => setDraft((d) => (d ? { ...d, nav: fn(d.nav) } : d))
  const update = (id: string, fn: (i: NavItem) => NavItem) =>
    setNav((n) => n.map((i) => (i.id === id ? fn(i) : { ...i, children: i.children.map((c) => (c.id === id ? fn(c) : c)) })))
  const remove = (id: string) => setNav((n) => n.filter((i) => i.id !== id).map((i) => ({ ...i, children: i.children.filter((c) => c.id !== id) })))

  const save = () => {
    commit((s) => ({ ...s, nav: draft.nav, settings: { ...s.settings, ctaLabel: draft.ctaLabel, ctaLink: draft.ctaLink } }), { area: 'navigation', action: 'Updated', target: 'Header menu', link: '/zms/navigation/' })
    toast('Navigation saved')
  }

  const row = (item: NavItem, i: number, siblings: NavItem[], parent?: NavItem) => (
    <div className={cx('z-navrow', parent && 'z-navrow--child', !item.visible && 'is-hidden')}>
      <div className="z-navrow__move">
        <IconBtn icon="chevron-up" label="Move up" size={14} disabled={i === 0} onClick={() => (parent ? update(parent.id, (p) => ({ ...p, children: moveIn(p.children, i, -1) })) : setNav((n) => moveIn(n, i, -1)))} />
        <IconBtn icon="chevron-down" label="Move down" size={14} disabled={i === siblings.length - 1} onClick={() => (parent ? update(parent.id, (p) => ({ ...p, children: moveIn(p.children, i, 1) })) : setNav((n) => moveIn(n, i, 1)))} />
      </div>
      <input className="z-input" value={item.label[lang]} onChange={(e) => update(item.id, (x) => ({ ...x, label: { ...x.label, [lang]: e.target.value } }))} aria-label={`Label (${lang.toUpperCase()})`} placeholder="Label" />
      <span className="z-prefix z-prefix--sm">
        <span>/</span>
        <input className="z-input" value={item.link} onChange={(e) => update(item.id, (x) => ({ ...x, link: e.target.value }))} aria-label="Link" placeholder="page-url/" />
      </span>
      <Toggle checked={item.visible} onChange={(v) => update(item.id, (x) => ({ ...x, visible: v }))} />
      {!parent && (
        <IconBtn icon={open === item.id ? 'chevron-up' : 'list'} label={open === item.id ? 'Hide dropdown links' : `Dropdown links (${item.children.length})`} onClick={() => setOpen(open === item.id ? null : item.id)} size={15} />
      )}
      <IconBtn icon="trash-2" tone="danger" label="Remove" onClick={() => remove(item.id)} size={15} />
    </div>
  )

  return (
    <div className="z-page">
      <PageHead eyebrow="Site" title="Navigation" desc="The header menu, its dropdowns and the call-to-action button." actions={<LangTabs value={lang} onChange={setLang} />} />

      <Card title="Preview" desc="How the header reads with these settings.">
        <div className="z-navpreview">
          <Logo height={20} />
          <ul>
            {draft.nav
              .filter((i) => i.visible)
              .map((i) => (
                <li key={i.id}>
                  {i.label[lang] || '—'}
                  {i.children.some((c) => c.visible) && <Icon name="chevron-down" size={12} />}
                </li>
              ))}
          </ul>
          <span className="z-navpreview__search">
            <Icon name="search" size={12} /> {lang === 'fr' ? 'Rechercher' : 'Search'}
          </span>
          <span className="z-navpreview__cta">{draft.ctaLabel[lang]} ›</span>
        </div>
      </Card>

      <Card
        title="Header menu"
        desc="Open an item's list to edit its dropdown links. Links are relative to the site, e.g. zaf/ or services/."
        actions={
          <Btn size="sm" icon="plus" onClick={() => setNav((n) => [...n, newItem()])}>
            Add menu item
          </Btn>
        }
      >
        <div className="z-navlist">
          {draft.nav.map((item, i) => (
            <div key={item.id} className="z-navgroup">
              {row(item, i, draft.nav)}
              {open === item.id && (
                <div className="z-navchildren">
                  {item.children.map((c, j) => (
                    <div key={c.id}>{row(c, j, item.children, item)}</div>
                  ))}
                  <Btn size="sm" variant="ghost" icon="plus" onClick={() => update(item.id, (p) => ({ ...p, children: [...p.children, newItem()] }))}>
                    Add dropdown link
                  </Btn>
                </div>
              )}
            </div>
          ))}
        </div>
      </Card>

      <Card title="Call-to-action button" desc="The dark button at the right of the header.">
        <div className="z-form__row">
          <Input label={`Label (${lang.toUpperCase()})`} value={draft.ctaLabel[lang]} onChange={(e) => setDraft((d) => (d ? { ...d, ctaLabel: { ...d.ctaLabel, [lang]: e.target.value } } : d))} />
          <Input label="Link" value={draft.ctaLink} onChange={(e) => setDraft((d) => (d ? { ...d, ctaLink: e.target.value } : d))} />
        </div>
      </Card>

      <SaveBar dirty={dirty} onDiscard={discard} onSave={save} />
    </div>
  )
}
