import { Link } from 'react-router'
import { useSession } from '../auth'
import { sampleTraffic } from '../sample'
import { useStore } from '../store'
import { StripeGradient } from '../../components/StripeGradient'
import { Btn, Card, Icon, siteUrl, useTitle } from '../ui'

function greeting() {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'
}

const NUM = new Intl.NumberFormat('en-GB')

export default function Overview() {
  useTitle('Overview')
  const { state } = useStore()
  const session = useSession()
  const firstName = (session?.name ?? state.settings.account.name).split(' ')[0]

  const pending = state.comments.filter((c) => c.status === 'pending')
  const drafts = state.articles.filter((a) => a.status !== 'published')
  const sections = state.books.flatMap((b) => b.sections)
  const drafted = sections.filter((s) => s.status !== 'planned').length
  const week = sampleTraffic(7).reduce((n, d) => n + d.visitors, 0)

  const stats = [
    { icon: 'message-circle', label: 'Comments to review', value: String(pending.length), to: '/zms/comments/' },
    { icon: 'edit-2', label: 'Journal articles', value: String(state.articles.length), to: '/zms/journal/' },
    { icon: 'folder', label: 'ZAF sections drafted', value: `${drafted}/${sections.length}`, to: '/zms/zaf/' },
    { icon: 'bar-chart-2', label: 'Visitors this week', value: NUM.format(week), to: '/zms/visitors/' },
  ]

  const todo = [
    ...pending.map((c) => ({ key: c.id, icon: 'message-circle', title: `${c.name} commented`, text: c.text, to: `/zms/comments/?comment=${c.id}` })),
    ...drafts.map((a) => ({ key: a.id, icon: 'edit-2', title: 'Draft article', text: a.title.en || 'Untitled article', to: `/zms/journal/${a.id}/` })),
  ].slice(0, 6)

  return (
    <div className="z-page">
      <section className="z-hello" aria-labelledby="z-hello-title">
        <div className="z-hello__band" aria-hidden="true">
          <StripeGradient className="s-hero__canvas" />
        </div>
        <div className="z-hello__copy">
          <p className="z-hello__date">{new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date())}</p>
          <h1 id="z-hello-title" className="z-hello__title">
            {greeting()}, {firstName}.
          </h1>
          <p className="z-hello__text">{pending.length ? `${pending.length} ${pending.length === 1 ? 'comment is' : 'comments are'} waiting for your reply.` : 'Everything is up to date.'}</p>
          <div className="z-hello__actions">
            {pending.length > 0 ? (
              <Btn variant="primary" icon="message-circle" to="/zms/comments/">
                Review comments
              </Btn>
            ) : (
              <Btn variant="primary" icon="edit-2" to="/zms/journal/new/">
                Write an article
              </Btn>
            )}
            <Btn icon="external-link" href={siteUrl('')}>
              Open zawatu.com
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
          </Link>
        ))}
      </div>

      <Card title="Needs your attention">
        {todo.length === 0 ? (
          <p className="z-allclear">
            <Icon name="check-circle" size={18} />
            Nothing is waiting. Every comment has an answer and every article is published.
          </p>
        ) : (
          <ul className="z-todo">
            {todo.map((t) => (
              <li key={t.key}>
                <Link to={t.to} className="z-todo__row">
                  <span className="z-stat__icon" aria-hidden="true">
                    <Icon name={t.icon} size={16} />
                  </span>
                  <span className="z-todo__text">
                    <strong>{t.title}</strong>
                    <span>{t.text}</span>
                  </span>
                  <Icon name="chevron-right" size={16} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
