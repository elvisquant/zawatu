import { Link } from 'react-router'
import { ZIcon } from '../icons'
import { nowIso, useStore } from '../store'
import type { ZService } from '../types'
import { Badge, Btn, Icon, PageHead, Toggle, cx, siteUrl, useTitle, useToast } from '../ui'

export const BUILT_IN_SERVICES = new Set(['system-design', 'data-engineering', 'software-engineering', 'platform-engineering'])

export default function Expertise() {
  useTitle('Expertise')
  const { state, commit } = useStore()
  const toast = useToast()

  const toggle = (s: ZService, visible: boolean) => {
    commit((st) => ({ ...st, services: st.services.map((x) => (x.slug === s.slug ? { ...x, visible, updatedAt: nowIso() } : x)) }), {
      area: 'expertise',
      action: visible ? 'Showed expertise area' : 'Hid expertise area',
      target: s.title.en,
      link: `/zms/expertise/${s.slug}/`,
    })
    toast(visible ? `“${s.title.en}” is visible` : `“${s.title.en}” is hidden`)
  }

  return (
    <div className="z-page">
      <PageHead
        title="Expertise"
        desc="The practice areas shown on the home page, the Expertise page and their own detail pages."
        actions={
          <Btn variant="primary" icon="plus" to="/zms/expertise/new/">
            Add area
          </Btn>
        }
      />
      <div className="z-services">
        {state.services.map((s, i) => (
          <article key={s.slug} className={cx('z-service', !s.visible && 'is-hidden')}>
            <div className="z-service__top">
              <span className="z-stat__icon z-service__icon" aria-hidden="true">
                <ZIcon name={s.icon} size={20} />
              </span>
              <span className="z-service__num">0{i + 1}</span>
              <Toggle checked={s.visible} onChange={(v) => toggle(s, v)} />
            </div>
            <h2 className="z-service__title">
              <Link to={`/zms/expertise/${s.slug}/`}>{s.title.en}</Link>
            </h2>
            <p className="z-service__desc">{s.desc.en}</p>
            <div className="z-service__meta">
              <Badge dot={false}>{s.short.en}</Badge>
              <span className="z-muted z-small">{s.deliverables.en.length} deliverables</span>
              {!s.visible && <Badge tone="grey">Hidden</Badge>}
            </div>
            <div className="z-service__actions">
              <Btn size="sm" icon="edit-2" to={`/zms/expertise/${s.slug}/`}>
                Edit
              </Btn>
              {BUILT_IN_SERVICES.has(s.slug) && (
                <Btn size="sm" variant="ghost" icon="external-link" href={siteUrl(`services/${s.slug}/`)}>
                  View page
                </Btn>
              )}
            </div>
          </article>
        ))}
        <Link to="/zms/expertise/new/" className="z-service z-service--add">
          <Icon name="plus" size={20} />
          <strong>Add an expertise area</strong>
          <span>It gets its own detail page at /services/…</span>
        </Link>
      </div>
    </div>
  )
}
