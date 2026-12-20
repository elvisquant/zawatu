import { useState } from 'react'
import { useSearchParams } from 'react-router'
import type { ServiceIcon } from '../../i18n/strings'
import { SERVICE_FEATHER } from '../../lib/assets'
import { nowIso, useStore } from '../store'
import type { Lang, ZService } from '../types'
import { Badge, Btn, ConfirmModal, Drawer, Icon, IconBtn, Input, LangTabs, PageHead, Segmented, TextArea, Toggle, cx, siteUrl, slugify, useTitle, useToast } from '../ui'

const BUILT_IN = new Set(['system-design', 'data-engineering', 'software-engineering', 'platform-engineering'])

export default function Expertise() {
  useTitle('Expertise')
  const { state, commit } = useStore()
  const toast = useToast()
  const [params, setParams] = useSearchParams()
  const editSlug = params.get('edit')
  const editing = editSlug === 'new' ? 'new' : state.services.find((s) => s.slug === editSlug) ?? null

  const toggle = (s: ZService, visible: boolean) => {
    commit((st) => ({ ...st, services: st.services.map((x) => (x.slug === s.slug ? { ...x, visible, updatedAt: nowIso() } : x)) }), {
      area: 'expertise',
      action: visible ? 'Showed expertise area' : 'Hid expertise area',
      target: s.title.en,
      link: `/zms/expertise/?edit=${s.slug}`,
    })
    toast(visible ? `“${s.title.en}” is visible` : `“${s.title.en}” is hidden`)
  }

  return (
    <div className="z-page">
      <PageHead
        eyebrow="Content"
        title="Expertise"
        desc="The practice areas shown on the home page, the Expertise page and their own detail pages."
        actions={
          <Btn variant="primary" icon="plus" onClick={() => setParams({ edit: 'new' })}>
            Add area
          </Btn>
        }
      />
      <div className="z-services">
        {state.services.map((s, i) => (
          <article key={s.slug} className={cx('z-service', !s.visible && 'is-hidden')}>
            <div className="z-service__top">
              <span className="z-stat__icon z-service__icon" aria-hidden="true">
                <Icon name={SERVICE_FEATHER[s.icon]} size={20} />
              </span>
              <span className="z-service__num">0{i + 1}</span>
              <Toggle checked={s.visible} onChange={(v) => toggle(s, v)} />
            </div>
            <h2 className="z-service__title">{s.title.en}</h2>
            <p className="z-service__desc">{s.desc.en}</p>
            <div className="z-service__meta">
              <Badge dot={false}>{s.short.en}</Badge>
              <span className="z-muted z-small">{s.deliverables.en.length} deliverables</span>
              {!s.visible && <Badge tone="grey">Hidden</Badge>}
            </div>
            <div className="z-service__actions">
              <Btn size="sm" icon="edit-2" onClick={() => setParams({ edit: s.slug })}>
                Edit
              </Btn>
              {BUILT_IN.has(s.slug) && (
                <Btn size="sm" variant="ghost" icon="external-link" href={siteUrl(`services/${s.slug}/`)}>
                  View page
                </Btn>
              )}
            </div>
          </article>
        ))}
        <button type="button" className="z-service z-service--add" onClick={() => setParams({ edit: 'new' })}>
          <Icon name="plus" size={20} />
          <strong>Add an expertise area</strong>
          <span>It gets its own detail page at /services/…</span>
        </button>
      </div>
      {editing && <ServiceDrawer key={editSlug!} service={editing === 'new' ? null : editing} onClose={() => setParams({}, { replace: true })} />}
    </div>
  )
}

const ICONS: ServiceIcon[] = ['system', 'data', 'software', 'platform']

function ServiceDrawer({ service, onClose }: { service: ZService | null; onClose: () => void }) {
  const { state, commit } = useStore()
  const toast = useToast()
  const [lang, setLang] = useState<Lang>('en')
  const [deleting, setDeleting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [form, setForm] = useState<ZService>(
    service ?? { slug: '', icon: 'system', visible: false, title: { en: '', fr: '' }, short: { en: '', fr: '' }, desc: { en: '', fr: '' }, deliverables: { en: [''], fr: [''] }, updatedAt: nowIso() },
  )
  const isNew = !service
  const slug = isNew ? slugify(form.slug || form.title.en) : form.slug
  const error = !form.title.en.trim() ? 'The English title is required.' : isNew && (!slug || state.services.some((s) => s.slug === slug)) ? 'Choose a unique URL for this area.' : ''

  const list = form.deliverables[lang]
  const setList = (fn: (l: string[]) => string[], both = false) =>
    setForm((f) => ({ ...f, deliverables: both ? { en: fn(f.deliverables.en), fr: fn(f.deliverables.fr) } : { ...f.deliverables, [lang]: fn(f.deliverables[lang]) } }))
  const move = (i: number, dir: -1 | 1) =>
    setList((l) => {
      const j = i + dir
      if (j < 0 || j >= l.length) return l
      const c = [...l]
      ;[c[i], c[j]] = [c[j]!, c[i]!]
      return c
    }, true)

  const save = () => {
    setSubmitted(true)
    if (error) return
    const clean = (l: string[]) => l.map((d) => d.trim()).filter(Boolean)
    const next: ZService = { ...form, slug, deliverables: { en: clean(form.deliverables.en), fr: clean(form.deliverables.fr) }, updatedAt: nowIso() }
    commit((s) => ({ ...s, services: isNew ? [...s.services, next] : s.services.map((x) => (x.slug === service!.slug ? next : x)) }), {
      area: 'expertise',
      action: isNew ? 'Added expertise area' : 'Updated expertise area',
      target: next.title.en,
      link: `/zms/expertise/?edit=${next.slug}`,
    })
    toast(isNew ? `Added “${next.title.en}”` : 'Changes saved')
    onClose()
  }

  return (
    <Drawer
      eyebrow="Expertise"
      title={isNew ? 'New expertise area' : service!.title.en}
      onClose={onClose}
      footer={
        <>
          {!isNew && !BUILT_IN.has(service!.slug) && (
            <Btn variant="danger" icon="trash-2" className="z-mr-auto" onClick={() => setDeleting(true)}>
              Delete
            </Btn>
          )}
          <Btn onClick={onClose}>Cancel</Btn>
          <Btn variant="primary" icon="check" onClick={save}>
            {isNew ? 'Add area' : 'Save'}
          </Btn>
        </>
      }
    >
      <div className="z-form">
        <LangTabs value={lang} onChange={setLang} missing={{ fr: !form.title.fr.trim() || !form.desc.fr.trim() }} />
        <Input label={`Title (${lang.toUpperCase()})`} value={form.title[lang]} onChange={(e) => setForm({ ...form, title: { ...form.title, [lang]: e.target.value } })} error={submitted && lang === 'en' ? error : ''} />
        <Input label="Short label" hint="Used in menus and chips, e.g. “Data platforms”." value={form.short[lang]} onChange={(e) => setForm({ ...form, short: { ...form.short, [lang]: e.target.value } })} />
        <TextArea label="Description" counter={180} rows={3} value={form.desc[lang]} onChange={(e) => setForm({ ...form, desc: { ...form.desc, [lang]: e.target.value } })} />
        <div className="z-field">
          <span className="z-field__label">Icon</span>
          <Segmented
            label="Icon"
            value={form.icon}
            onChange={(icon) => setForm({ ...form, icon })}
            options={ICONS.map((ic) => [ic, <Icon key={ic} name={SERVICE_FEATHER[ic]} size={16} />])}
          />
        </div>
        <div className="z-items">
          <div className="z-items__head">
            <span className="z-field__label">Potential deliverables ({lang.toUpperCase()})</span>
          </div>
          {list.map((d, i) => (
            <div key={i} className="z-item z-item--row">
              <span className="z-item__num">{i + 1}</span>
              <input className="z-input" value={d} onChange={(e) => setList((l) => l.map((x, j) => (j === i ? e.target.value : x)))} aria-label={`Deliverable ${i + 1}`} placeholder="A concrete deliverable" />
              <div className="z-item__tools">
                <IconBtn icon="arrow-up" label="Move up" onClick={() => move(i, -1)} disabled={i === 0} size={14} />
                <IconBtn icon="arrow-down" label="Move down" onClick={() => move(i, 1)} disabled={i === list.length - 1} size={14} />
                <IconBtn icon="trash-2" tone="danger" label="Remove" onClick={() => setList((l) => l.filter((_, j) => j !== i), true)} size={14} />
              </div>
            </div>
          ))}
          <Btn size="sm" icon="plus" onClick={() => setList((l) => [...l, ''], true)}>
            Add deliverable
          </Btn>
        </div>
        {isNew && (
          <Input label="URL" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder={slugify(form.title.en) || 'area-url'} hint={`zawatu.com/services/${slug || '…'}/`} error={submitted && lang === 'en' && error.startsWith('Choose') ? error : ''} />
        )}
        <Toggle checked={form.visible} onChange={(v) => setForm({ ...form, visible: v })} label="Visible on the site" desc="Hidden areas keep their content but are not listed." />
      </div>
      {deleting && (
        <ConfirmModal
          title={`Delete “${form.title.en}”?`}
          text="The expertise area and its detail page will be removed from this workspace."
          onConfirm={() => {
            commit((s) => ({ ...s, services: s.services.filter((x) => x.slug !== service!.slug) }), { area: 'expertise', action: 'Deleted expertise area', target: form.title.en })
            toast('Expertise area deleted')
            onClose()
          }}
          onClose={() => setDeleting(false)}
        />
      )}
    </Drawer>
  )
}
