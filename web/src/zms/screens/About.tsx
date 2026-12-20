import { useState } from 'react'
import { withEm } from '../../components/ui'
import { IconPicker, ZIcon } from '../icons'
import { ImageField } from '../MediaPicker'
import { uid } from '../seed'
import { nowIso, useStore } from '../store'
import type { AboutData, ExperienceArea, Lang, TimelineEntry } from '../types'
import { Badge, Btn, Card, IconBtn, Input, LangTabs, PageHead, SaveBar, TextArea, mediaUrl, relativeTime, siteUrl, useDraft, useTitle, useToast } from '../ui'

function moveIn<T>(list: T[], i: number, dir: -1 | 1): T[] {
  const j = i + dir
  if (j < 0 || j >= list.length) return list
  const c = [...list]
  ;[c[i], c[j]] = [c[j]!, c[i]!]
  return c
}

export default function About() {
  useTitle('About')
  const { state, commit } = useStore()
  const toast = useToast()
  const { draft, setDraft, dirty, discard } = useDraft<AboutData>(state.about)
  const [lang, setLang] = useState<Lang>('en')
  if (!draft) return null

  const set = <K extends keyof AboutData>(key: K, value: AboutData[K]) => setDraft((d) => (d ? { ...d, [key]: value } : d))
  const setLocal = (key: 'role' | 'location' | 'title' | 'intro' | 'body' | 'note', value: string) => setDraft((d) => (d ? { ...d, [key]: { ...d[key], [lang]: value } } : d))
  const setEntry = (id: string, fn: (e: TimelineEntry) => TimelineEntry) => set('timeline', draft.timeline.map((e) => (e.id === id ? fn(e) : e)))
  const setArea = (id: string, fn: (a: ExperienceArea) => ExperienceArea) => set('areas', draft.areas.map((a) => (a.id === id ? fn(a) : a)))

  const save = () => {
    const next = { ...draft, updatedAt: nowIso() }
    commit((s) => ({ ...s, about: next }), { area: 'about', action: 'Updated', target: 'About page', link: '/zms/about/' })
    toast('About saved')
  }

  const initials = draft.name
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
  const l = (v: Record<Lang, string>) => v[lang]
  const missingFr = !draft.intro.fr.trim() || !draft.body.fr.trim()

  return (
    <div className="z-page">
      <PageHead
        title={
          <span className="z-titleline">
            About
            {dirty && <Badge tone="amber" dot={false}>Unsaved</Badge>}
          </span>
        }
        desc={`The founder profile and background shown on zawatu.com/about. Last saved ${relativeTime(state.about.updatedAt)}.`}
        actions={
          <>
            <Btn variant="ghost" icon="external-link" href={siteUrl(`${lang === 'fr' ? 'fr/' : ''}about/`)}>
              View live
            </Btn>
            <Btn variant="primary" icon="check" onClick={save} disabled={!dirty}>
              Save
            </Btn>
          </>
        }
      />

      <div className="z-langbar">
        <LangTabs value={lang} onChange={setLang} missing={{ fr: missingFr }} />
        <span className="z-muted z-small">Names, emails, links and icons are shared by both languages.</span>
      </div>

      <div className="z-grid z-grid--editor">
        <div className="z-stack">
          <Card title="Profile">
            <div className="z-form">
              <ImageField label="Photo" value={draft.photo} onChange={(src) => set('photo', src)} />
              <div className="z-form__row">
                <Input label="Name" value={draft.name} onChange={(e) => set('name', e.target.value)} />
                <Input label={`Role (${lang.toUpperCase()})`} value={l(draft.role)} onChange={(e) => setLocal('role', e.target.value)} />
              </div>
              <div className="z-form__row">
                <Input label={`Location (${lang.toUpperCase()})`} value={l(draft.location)} onChange={(e) => setLocal('location', e.target.value)} />
                <Input label="Email" type="email" value={draft.email} onChange={(e) => set('email', e.target.value)} />
              </div>
              <Input label="LinkedIn" value={draft.linkedin} onChange={(e) => set('linkedin', e.target.value)} />
            </div>
          </Card>

          <Card title="Introduction">
            <div className="z-form">
              <Input label="Heading" hint="Wrap a phrase in *stars* to show it in sage." value={l(draft.title)} onChange={(e) => setLocal('title', e.target.value)} />
              <TextArea label="Introduction" rows={3} value={l(draft.intro)} onChange={(e) => setLocal('intro', e.target.value)} />
              <TextArea label="Story" rows={4} value={l(draft.body)} onChange={(e) => setLocal('body', e.target.value)} />
              <TextArea label="Personal note (quote)" rows={3} value={l(draft.note)} onChange={(e) => setLocal('note', e.target.value)} />
            </div>
          </Card>

          <Card
            title="Career"
            desc="The professional background timeline."
            actions={
              <Btn size="sm" icon="plus" onClick={() => set('timeline', [...draft.timeline, { id: uid('tl'), icon: 'briefcase', org: '', stage: { en: '', fr: '' }, role: { en: '', fr: '' }, desc: { en: '', fr: '' } }])}>
                Add step
              </Btn>
            }
          >
            <div className="z-entries">
              {draft.timeline.map((e, i) => (
                <div key={e.id} className="z-entry">
                  <div className="z-entry__head">
                    <span className="z-entry__icon">
                      <ZIcon name={e.icon} size={16} />
                    </span>
                    <strong>{e.org || 'New step'}</strong>
                    <div className="z-item__tools">
                      <IconBtn icon="arrow-up" label="Move up" size={14} disabled={i === 0} onClick={() => set('timeline', moveIn(draft.timeline, i, -1))} />
                      <IconBtn icon="arrow-down" label="Move down" size={14} disabled={i === draft.timeline.length - 1} onClick={() => set('timeline', moveIn(draft.timeline, i, 1))} />
                      <IconBtn icon="trash-2" tone="danger" label="Remove step" size={14} onClick={() => set('timeline', draft.timeline.filter((x) => x.id !== e.id))} />
                    </div>
                  </div>
                  <div className="z-form__row">
                    <Input label="Organisation" value={e.org} onChange={(ev) => setEntry(e.id, (x) => ({ ...x, org: ev.target.value }))} />
                    <Input label="Period or stage" value={l(e.stage)} onChange={(ev) => setEntry(e.id, (x) => ({ ...x, stage: { ...x.stage, [lang]: ev.target.value } }))} />
                  </div>
                  <Input label="Role" value={l(e.role)} onChange={(ev) => setEntry(e.id, (x) => ({ ...x, role: { ...x.role, [lang]: ev.target.value } }))} />
                  <TextArea label="Description" rows={2} value={l(e.desc)} onChange={(ev) => setEntry(e.id, (x) => ({ ...x, desc: { ...x.desc, [lang]: ev.target.value } }))} />
                  <IconPicker value={e.icon} onChange={(icon) => setEntry(e.id, (x) => ({ ...x, icon }))} />
                </div>
              ))}
            </div>
          </Card>

          <Card
            title="Experience applied"
            desc="How the experience informs an engagement."
            actions={
              <Btn size="sm" icon="plus" onClick={() => set('areas', [...draft.areas, { id: uid('ar'), icon: 'layers', area: { en: '', fr: '' }, experience: { en: '', fr: '' }, deliverables: { en: '', fr: '' } }])}>
                Add area
              </Btn>
            }
          >
            <div className="z-entries">
              {draft.areas.map((a, i) => (
                <div key={a.id} className="z-entry">
                  <div className="z-entry__head">
                    <span className="z-entry__icon">
                      <ZIcon name={a.icon} size={16} />
                    </span>
                    <strong>{l(a.area) || 'New area'}</strong>
                    <div className="z-item__tools">
                      <IconBtn icon="arrow-up" label="Move up" size={14} disabled={i === 0} onClick={() => set('areas', moveIn(draft.areas, i, -1))} />
                      <IconBtn icon="arrow-down" label="Move down" size={14} disabled={i === draft.areas.length - 1} onClick={() => set('areas', moveIn(draft.areas, i, 1))} />
                      <IconBtn icon="trash-2" tone="danger" label="Remove area" size={14} onClick={() => set('areas', draft.areas.filter((x) => x.id !== a.id))} />
                    </div>
                  </div>
                  <Input label="Area" value={l(a.area)} onChange={(ev) => setArea(a.id, (x) => ({ ...x, area: { ...x.area, [lang]: ev.target.value } }))} />
                  <div className="z-form__row">
                    <TextArea label="Experience applied" rows={2} value={l(a.experience)} onChange={(ev) => setArea(a.id, (x) => ({ ...x, experience: { ...x.experience, [lang]: ev.target.value } }))} />
                    <TextArea label="Potential deliverables" rows={2} value={l(a.deliverables)} onChange={(ev) => setArea(a.id, (x) => ({ ...x, deliverables: { ...x.deliverables, [lang]: ev.target.value } }))} />
                  </div>
                  <IconPicker value={a.icon} onChange={(icon) => setArea(a.id, (x) => ({ ...x, icon }))} />
                </div>
              ))}
            </div>
          </Card>
        </div>

        <aside className="z-stack z-sticky">
          <Card title="Preview">
            <div className="z-profilecard">
              {draft.photo ? (
                <img className="z-profilecard__photo" src={mediaUrl(draft.photo)} alt="" />
              ) : (
                <span className="zms-avatar zms-avatar--lg" aria-hidden="true">
                  {initials}
                </span>
              )}
              <strong className="z-profilecard__name">{draft.name}</strong>
              <span className="z-muted z-small">{l(draft.role)}</span>
              <ul className="z-profilecard__facts">
                <li>
                  <ZIcon name="map-pin" size={14} />
                  {l(draft.location)}
                </li>
                <li>
                  <ZIcon name="mail" size={14} />
                  {draft.email}
                </li>
                <li>
                  <ZIcon name="linkedin" size={14} />
                  LinkedIn
                </li>
              </ul>
            </div>
            <p className="z-profilecard__title">{withEm(l(draft.title))}</p>
            <ol className="z-minitimeline">
              {draft.timeline.map((e) => (
                <li key={e.id}>
                  <span className="z-entry__icon">
                    <ZIcon name={e.icon} size={13} />
                  </span>
                  <span>
                    <strong>{e.org || '—'}</strong>
                    <small>{l(e.stage)}</small>
                  </span>
                </li>
              ))}
            </ol>
          </Card>
        </aside>
      </div>

      <SaveBar dirty={dirty} onDiscard={discard} onSave={save} />
    </div>
  )
}
