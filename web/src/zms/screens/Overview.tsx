import { Link } from 'react-router'
import { StripeGradient } from '../../components/StripeGradient'
import type { FeatherName } from '../../components/FeatherIcon'
import { useSession } from '../auth'
import { useStore } from '../store'
import type { ActivityArea, ZmsState } from '../types'
import { Btn, Card, Icon, PAGE_STATUS, StatusPill, ARTICLE_STATUS, ZAF_STATUS, relativeTime, siteUrl, useTitle } from '../ui'

const AREA_ICON: Record<ActivityArea, FeatherName> = {
  pages: 'file',
  journal: 'edit-2',
  zaf: 'book',
  expertise: 'briefcase',
  media: 'image',
  navigation: 'navigation',
  settings: 'settings',
  system: 'zap',
}

function greeting() {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'
}

/** Share of visible page blocks that have French text wherever English has text. */
function frenchCoverage(state: ZmsState): number {
  let total = 0
  let done = 0
  for (const p of state.pages)
    for (const b of p.sections) {
      if (!b.visible) continue
      const en = b.content.en
      const fr = b.content.fr
      for (const key of ['eyebrow', 'title', 'body'] as const) {
        if (!en[key].trim()) continue
        total++
        if (fr[key].trim()) done++
      }
    }
  for (const a of state.articles) {
    total += 2
    if (a.title.fr.trim()) done++
    if (a.body.fr.trim()) done++
  }
  return total ? Math.round((done / total) * 100) : 100
}

export default function Overview() {
  useTitle('Overview')
  const { state } = useStore()
  const session = useSession()
  const firstName = (session?.name ?? state.settings.account.name).split(' ')[0]

  const sections = state.books.flatMap((b) => b.sections)
  const drafted = sections.filter((s) => s.status !== 'planned').length
  const inReview = sections.filter((s) => s.status === 'review')
  const draftPages = state.pages.filter((p) => p.status !== 'published')
  const draftArticles = state.articles.filter((a) => a.status !== 'published')
  const coverage = frenchCoverage(state)
  const waiting = draftPages.length + draftArticles.length

  const stats: { icon: FeatherName; label: string; value: string; sub: string; to: string }[] = [
    { icon: 'file', label: 'Pages', value: String(state.pages.length), sub: `${state.pages.length - draftPages.length} published · ${draftPages.length} not published`, to: '/zms/pages/' },
    { icon: 'book', label: 'ZAF sections drafted', value: `${drafted}/${sections.length}`, sub: `${state.books.length} books · ${inReview.length} in review`, to: '/zms/zaf/' },
    { icon: 'edit-2', label: 'Journal articles', value: String(state.articles.length), sub: `${state.articles.length - draftArticles.length} published · ${draftArticles.length} drafts`, to: '/zms/journal/' },
    { icon: 'globe', label: 'French coverage', value: `${coverage}%`, sub: 'Page and article text with a French version', to: '/zms/pages/' },
  ]

  const attention = [
    ...draftPages.map((p) => ({ key: `p-${p.id}`, icon: 'file' as FeatherName, title: p.title.en, meta: <StatusPill map={PAGE_STATUS} value={p.status} />, to: `/zms/pages/${p.id}/` })),
    ...draftArticles.map((a) => ({ key: `a-${a.id}`, icon: 'edit-2' as FeatherName, title: a.title.en || 'Untitled article', meta: <StatusPill map={ARTICLE_STATUS} value={a.status} />, to: `/zms/journal/${a.id}/` })),
    ...inReview.map((s) => ({ key: `s-${s.id}`, icon: 'book' as FeatherName, title: `${s.id} · ${s.title.en}`, meta: <StatusPill map={ZAF_STATUS} value={s.status} />, to: `/zms/zaf/?section=${s.id}` })),
  ]

  const quick: [FeatherName, string, string][] = [
    ['file', 'New page', '/zms/pages/?new=1'],
    ['edit-2', 'Write an article', '/zms/journal/?new=1'],
    ['book', 'Add a ZAF section', '/zms/zaf/?new=1'],
    ['upload', 'Upload media', '/zms/media/?upload=1'],
    ['navigation', 'Edit navigation', '/zms/navigation/'],
    ['settings', 'Site settings', '/zms/settings/'],
  ]

  return (
    <div className="z-page">
      <section className="z-welcome">
        <div className="z-welcome__band" aria-hidden="true">
          <StripeGradient className="s-hero__canvas" />
        </div>
        <div className="z-welcome__copy">
          <p className="z-eyebrow">{new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())}</p>
          <h1 className="z-welcome__title">
            {greeting()}, {firstName}.
          </h1>
          <p className="z-welcome__text">
            Here is the state of zawatu.com: {drafted} of {sections.length} ZAF sections drafted, {waiting === 0 ? 'nothing waiting to be published' : `${waiting} ${waiting === 1 ? 'item' : 'items'} waiting to be published`}.
          </p>
          <div className="z-welcome__actions">
            <Btn variant="primary" icon="plus" to="/zms/pages/?new=1">
              New page
            </Btn>
            <Btn icon="external-link" href={siteUrl('')}>
              Open the site
            </Btn>
          </div>
        </div>
      </section>

      <div className="z-stats">
        {stats.map((s) => (
          <Link key={s.label} to={s.to} className="z-stat">
            <span className="z-stat__icon" aria-hidden="true">
              <Icon name={s.icon} size={18} />
            </span>
            <span className="z-stat__label">{s.label}</span>
            <span className="z-stat__value">{s.value}</span>
            <span className="z-stat__sub">{s.sub}</span>
          </Link>
        ))}
      </div>

      <div className="z-grid z-grid--main">
        <Card title="Recent activity" desc="Changes made in this workspace." actions={<Btn size="sm" variant="ghost" to="/zms/settings/?tab=data">History & data</Btn>}>
          <ol className="z-activity">
            {state.activity.slice(0, 8).map((a) => (
              <li key={a.id} className="z-activity__item">
                <span className="z-activity__icon" aria-hidden="true">
                  <Icon name={AREA_ICON[a.area]} size={15} />
                </span>
                <span className="z-activity__text">
                  <strong>{a.action}</strong> {a.link ? <Link to={a.link}>{a.target}</Link> : <span>{a.target}</span>}
                </span>
                <time className="z-activity__time" dateTime={a.at}>
                  {relativeTime(a.at)}
                </time>
              </li>
            ))}
          </ol>
        </Card>

        <div className="z-stack">
          <Card title="ZAF progress" actions={<Btn size="sm" variant="ghost" to="/zms/zaf/">Open</Btn>}>
            <ul className="z-progress">
              {state.books.map((b) => {
                const done = b.sections.filter((s) => s.status !== 'planned').length
                return (
                  <li key={b.slug}>
                    <Link to={`/zms/zaf/?book=${b.slug}`} className="z-progress__row">
                      <span className="z-progress__roman">{b.roman}</span>
                      <span className="z-progress__name">{b.title.en}</span>
                      <span className="z-progress__count">
                        {done}/{b.sections.length}
                      </span>
                      <span className="z-bar" aria-hidden="true">
                        <span style={{ width: `${Math.max((done / b.sections.length) * 100, done ? 4 : 0)}%` }} />
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </Card>
          <Card title="Visitor analytics">
            <p className="z-muted z-small">
              Not installed. The privacy page states that the site uses no advertising or analytics trackers. A privacy-friendly analytics service can be connected with the backend.
            </p>
          </Card>
        </div>
      </div>

      <div className="z-grid z-grid--half">
        <Card title="Needs attention" desc="Drafts, hidden pages and sections in review.">
          {attention.length === 0 ? (
            <p className="z-allclear">
              <Icon name="check-circle" size={18} />
              Everything is published. Nothing is waiting for review.
            </p>
          ) : (
            <ul className="z-list">
              {attention.slice(0, 6).map((item) => (
                <li key={item.key}>
                  <Link to={item.to} className="z-list__row">
                    <Icon name={item.icon} size={16} />
                    <span className="z-list__title">{item.title}</span>
                    {item.meta}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card title="Quick actions">
          <div className="z-quick">
            {quick.map(([icon, label, to]) => (
              <Link key={label} to={to} className="z-quick__item">
                <span className="z-stat__icon" aria-hidden="true">
                  <Icon name={icon} size={17} />
                </span>
                {label}
                <Icon name="chevron-right" size={15} className="z-quick__arrow" />
              </Link>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
