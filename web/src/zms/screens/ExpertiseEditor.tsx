import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { IconPicker, ZIcon } from '../icons'
import { nowIso, useStore } from '../store'
import type { Lang, ZService } from '../types'
import { Btn, Card, ConfirmButton, EmptyState, IconBtn, Input, LangTabs, PageHead, TextArea, Toggle, siteUrl, slugify, useTitle, useToast } from '../ui'
import { BUILT_IN_SERVICES } from './Expertise'

export default function ExpertiseEditorRoute() {
  const { slug } = useParams()
  return <ExpertiseEditor key={slug} slug={slug === 'new' ? undefined : slug} />
}

function ExpertiseEditor({ slug }: { slug?: string }) {
  const { state, commit } = useStore()
  const toast = useToast()
  const navigate = useNavigate()
  const isNew = !slug
  const service = state.services.find((s) => s.slug === slug)
  const [lang, setLang] = useState<Lang>('en')
  const [submitted, setSubmitted] = useState(false)
  const [form, setForm] = useState<ZService | undefined>(
    isNew ? { slug: '', icon: 'star', visible: false, title: { en: '', fr: '' }, short: { en: '', fr: '' }, desc: { en: '', fr: '' }, deliverables: { en: [''], fr: [''] }, updatedAt: nowIso() } : service,
  )
  useTitle(isNew ? 'New expertise area' : service ? `Edit · ${service.title.en}` : 'Not found')

  if (!form) {
    return (
      <div className="z-page">
        <EmptyState icon="briefcase" title="This expertise area does not exist" action={<Btn to="/zms/expertise/">Back to expertise</Btn>} />
      </div>
    )
  }

  const finalSlug = isNew ? slugify(form.slug || form.title.en) : form.slug
  const error = !form.title.en.trim() ? 'The English title is required.' : isNew && (!finalSlug || state.services.some((s) => s.slug === finalSlug)) ? 'Choose a unique URL for this area.' : ''
  const list = form.deliverables[lang]
  const setList = (fn: (l: string[]) => string[], both = false) =>
    setForm((f) => (f ? { ...f, deliverables: both ? { en: fn(f.deliverables.en), fr: fn(f.deliverables.fr) } : { ...f.deliverables, [lang]: fn(f.deliverables[lang]) } } : f))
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
    if (error) {
      setLang('en')
      return
    }
    const clean = (l: string[]) => l.map((d) => d.trim()).filter(Boolean)
    const next: ZService = { ...form, slug: finalSlug, deliverables: { en: clean(form.deliverables.en), fr: clean(form.deliverables.fr) }, updatedAt: nowIso() }
    commit((s) => ({ ...s, services: isNew ? [...s.services, next] : s.services.map((x) => (x.slug === service!.slug ? next : x)) }), {
      area: 'expertise',
      action: isNew ? 'Added expertise area' : 'Updated expertise area',
      target: next.title.en,
      link: `/zms/expertise/${next.slug}/`,
    })
    toast(isNew ? `Added “${next.title.en}”` : 'Changes saved')
    navigate('/zms/expertise/')
  }

  return (
    <div className="z-page z-page--form">
      <PageHead
        back={{ to: '/zms/expertise/', label: 'Expertise' }}
        title={
          <span className="z-titleline">
            <span className="z-stat__icon" aria-hidden="true">
              <ZIcon name={form.icon} size={18} />
            </span>
            {isNew ? 'New expertise area' : service!.title.en}
          </span>
        }
        actions={
          <>
            {!isNew && BUILT_IN_SERVICES.has(form.slug) && (
              <Btn variant="ghost" icon="external-link" href={siteUrl(`services/${form.slug}/`)}>
                View page
              </Btn>
            )}
            <Btn to="/zms/expertise/">Cancel</Btn>
            <Btn variant="primary" icon="check" onClick={save}>
              {isNew ? 'Add area' : 'Save'}
            </Btn>
          </>
        }
      />

      <Card>
        <div className="z-form">
          <LangTabs value={lang} onChange={setLang} missing={{ fr: !isNew && (!form.title.fr.trim() || !form.desc.fr.trim()) }} />
          <Input label={`Title (${lang.toUpperCase()})`} value={form.title[lang]} onChange={(e) => setForm({ ...form, title: { ...form.title, [lang]: e.target.value } })} error={submitted && error ? error : ''} />
          <Input label="Short label" hint="Used in menus and chips, e.g. “Data platforms”." value={form.short[lang]} onChange={(e) => setForm({ ...form, short: { ...form.short, [lang]: e.target.value } })} />
          <TextArea label="Description" counter={180} rows={3} value={form.desc[lang]} onChange={(e) => setForm({ ...form, desc: { ...form.desc, [lang]: e.target.value } })} />
          <IconPicker value={form.icon} onChange={(icon) => setForm({ ...form, icon })} />
        </div>
      </Card>

      <Card title={`Potential deliverables (${lang.toUpperCase()})`} desc="Adding, removing or reordering applies to both languages.">
        <div className="z-items">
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
      </Card>

      <Card title="Publishing">
        <div className="z-form">
          {isNew && <Input label="URL" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder={slugify(form.title.en) || 'area-url'} hint={`zawatu.com/services/${finalSlug || '…'}/`} />}
          <Toggle checked={form.visible} onChange={(v) => setForm({ ...form, visible: v })} label="Visible on the site" desc="Hidden areas keep their content but are not listed." />
        </div>
      </Card>

      {!isNew && !BUILT_IN_SERVICES.has(form.slug) && (
        <Card className="z-card--danger">
          <div className="z-dangerrow">
            <p className="z-muted z-small">Remove this expertise area and its detail page.</p>
            <ConfirmButton
              title="Delete this expertise area?"
              text="The area and its detail page are removed."
              onConfirm={() => {
                commit((s) => ({ ...s, services: s.services.filter((x) => x.slug !== service!.slug) }), { area: 'expertise', action: 'Deleted expertise area', target: form.title.en })
                toast('Expertise area deleted')
                navigate('/zms/expertise/')
              }}
            />
          </div>
        </Card>
      )}
    </div>
  )
}
