import { useMemo, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { COUNTRIES, COUNTRY_SHARE, PAGE_SHARE, SOURCE_SHARE, previousTraffic, sampleContacts, sampleTraffic, type DayStat } from '../sample'
import { useStore } from '../store'
import { Badge, Btn, Card, Icon, PageHead, SearchInput, Segmented, cx, formatDay, relativeTime, useTitle } from '../ui'

/** Chart ink: the site's sage, raised to pass the chroma check (validated with the dataviz validator). */
const INK = '#678a3c'
const NUM = new Intl.NumberFormat('en-GB')
const SHORT = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' })

type Period = 7 | 30 | 90
type Metric = 'visitors' | 'views'

const sum = (days: DayStat[], key: Metric) => days.reduce((n, d) => n + d[key], 0)
const change = (now: number, before: number) => (before ? Math.round(((now - before) / before) * 100) : 0)

export default function Visitors() {
  useTitle('Visitors')
  const { state } = useStore()
  const [period, setPeriod] = useState<Period>(30)
  const [metric, setMetric] = useState<Metric>('visitors')
  const [table, setTable] = useState(false)
  const [query, setQuery] = useState('')

  const days = useMemo(() => sampleTraffic(period), [period])
  const before = useMemo(() => previousTraffic(period), [period])
  const visitors = sum(days, 'visitors')
  const views = sum(days, 'views')
  const contacts = useMemo(() => sampleContacts(state.comments, (id) => state.articles.find((a) => a.id === id)?.title.en ?? 'Deleted article'), [state.comments, state.articles])
  const people = contacts.filter((c) => {
    const q = query.trim().toLowerCase()
    return !q || c.name.toLowerCase().includes(q) || c.email.includes(q) || (COUNTRIES[c.country] ?? '').toLowerCase().includes(q)
  })

  const kpis: { label: string; value: string; delta?: number; icon: string }[] = [
    { label: 'Visitors', value: NUM.format(visitors), delta: change(visitors, sum(before, 'visitors')), icon: 'users' },
    { label: 'Page views', value: NUM.format(views), delta: change(views, sum(before, 'views')), icon: 'eye' },
    { label: 'Countries', value: String(COUNTRY_SHARE.length), icon: 'globe' },
    { label: 'People with an email', value: String(new Set(contacts.map((c) => c.email)).size), icon: 'mail' },
  ]

  const exportCsv = () => {
    const rows = [['Name', 'Email', 'Country', 'Source', 'Detail', 'Date'], ...people.map((p) => [p.name, p.email, COUNTRIES[p.country] ?? p.country, p.source, p.detail, p.at.slice(0, 10)])]
    const csv = rows.map((r) => r.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(',')).join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    a.download = 'zawatu-contacts-sample.csv'
    a.click()
    URL.revokeObjectURL(a.href)
  }

  return (
    <div className="z-page">
      <PageHead
        title={
          <span className="z-titleline">
            Visitors
            <Badge tone="blue" dot={false}>
              Sample data
            </Badge>
          </span>
        }
        desc="Who visits zawatu.com, from which country, and the people who left their email through a comment or an enquiry."
      />

      <div className="z-filterbar">
        <Segmented
          label="Period"
          value={String(period) as '7' | '30' | '90'}
          onChange={(v) => setPeriod(Number(v) as Period)}
          options={[
            ['7', 'Last 7 days'],
            ['30', 'Last 30 days'],
            ['90', 'Last 90 days'],
          ]}
        />
        <p className="z-samplenote">
          <Icon name="info" size={14} />
          Illustrative numbers. The site collects nothing yet; real statistics need the backend, and the privacy page must be updated before they start.
        </p>
      </div>

      <div className="z-stats">
        {kpis.map((k) => (
          <div key={k.label} className="z-stat z-stat--static">
            <span className="z-stat__icon" aria-hidden="true">
              <Icon name={k.icon} size={18} />
            </span>
            <span className="z-stat__label">{k.label}</span>
            <span className="z-stat__value">{k.value}</span>
            <span className="z-stat__sub">
              {k.delta == null ? (
                `In the last ${period} days`
              ) : (
                <span className={cx('z-delta', k.delta < 0 && 'is-down')}>
                  <Icon name={k.delta < 0 ? 'arrow-down' : 'arrow-up'} size={12} />
                  {Math.abs(k.delta)}% vs previous {period} days
                </span>
              )}
            </span>
          </div>
        ))}
      </div>

      <Card
        title={metric === 'visitors' ? 'Visitors per day' : 'Page views per day'}
        actions={
          <>
            <Segmented
              label="Measure"
              value={metric}
              onChange={setMetric}
              options={[
                ['visitors', 'Visitors'],
                ['views', 'Page views'],
              ]}
            />
            <Btn size="sm" variant="ghost" icon={table ? 'bar-chart-2' : 'list'} onClick={() => setTable((t) => !t)}>
              {table ? 'Chart' : 'Table'}
            </Btn>
          </>
        }
      >
        {table ? <DayTable days={days} /> : <AreaChart days={days} metric={metric} />}
      </Card>

      <div className="z-grid z-grid--half">
        <Card title="Countries" desc={`Share of visitors, last ${period} days`}>
          <ul className="z-hbars">
            {COUNTRY_SHARE.map(([code, share]) => (
              <li key={code} className="z-hbar" title={`${COUNTRIES[code]}: ${NUM.format(Math.round(visitors * share))} visitors (${Math.round(share * 100)}%)`}>
                <span className="z-country">{code}</span>
                <span className="z-hbar__name">{COUNTRIES[code]}</span>
                <span className="z-hbar__track" aria-hidden="true">
                  <span style={{ width: `${(share / COUNTRY_SHARE[0]![1]) * 100}%`, background: INK }} />
                </span>
                <span className="z-hbar__value">
                  <strong>{NUM.format(Math.round(visitors * share))}</strong>
                  <small>{Math.round(share * 100)}%</small>
                </span>
              </li>
            ))}
          </ul>
        </Card>
        <div className="z-stack">
          <Card title="Most visited pages">
            <ol className="z-toplist">
              {PAGE_SHARE.map(([title, path, share], i) => (
                <li key={path}>
                  <span className="z-toplist__rank">{i + 1}</span>
                  <span className="z-toplist__text">
                    <strong>{title}</strong>
                    <small>{path}</small>
                  </span>
                  <span className="z-toplist__value">{NUM.format(Math.round(views * share))}</span>
                </li>
              ))}
            </ol>
          </Card>
          <Card title="How people arrive">
            <ul className="z-hbars z-hbars--compact">
              {SOURCE_SHARE.map(([name, share]) => (
                <li key={name} className="z-hbar" title={`${name}: ${Math.round(share * 100)}%`}>
                  <span className="z-hbar__name">{name}</span>
                  <span className="z-hbar__track" aria-hidden="true">
                    <span style={{ width: `${(share / SOURCE_SHARE[0]![1]) * 100}%`, background: INK }} />
                  </span>
                  <span className="z-hbar__value">
                    <strong>{Math.round(share * 100)}%</strong>
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>

      <Card
        pad={false}
        title="People who shared their email"
        desc="Only people who wrote a comment or sent an enquiry. Anonymous visitors have no email."
        actions={
          <Btn size="sm" icon="download" onClick={exportCsv}>
            Export CSV
          </Btn>
        }
      >
        <div className="z-toolbar">
          <SearchInput value={query} onChange={setQuery} placeholder="Search name, email or country" />
          <span className="z-muted z-small">{people.length} people</span>
        </div>
        <div className="z-table-wrap">
          <table className="z-table">
            <thead>
              <tr>
                <th scope="col">Person</th>
                <th scope="col">Country</th>
                <th scope="col">Source</th>
                <th scope="col" className="z-hide-md">
                  About
                </th>
                <th scope="col" className="z-hide-sm">
                  When
                </th>
              </tr>
            </thead>
            <tbody>
              {people.map((p, i) => (
                <tr key={`${p.email}-${i}`}>
                  <td>
                    <span className="z-person">
                      <span className="z-comment__avatar" aria-hidden="true">
                        {p.name
                          .split(/\s+/)
                          .map((x) => x[0])
                          .slice(0, 2)
                          .join('')}
                      </span>
                      <span>
                        <strong>{p.name}</strong>
                        <a href={`mailto:${p.email}`}>{p.email}</a>
                      </span>
                    </span>
                  </td>
                  <td>
                    <span className="z-countrycell">
                      <span className="z-country">{p.country}</span>
                      {COUNTRIES[p.country]}
                    </span>
                  </td>
                  <td>
                    <Badge tone={p.source === 'Comment' ? 'green' : 'blue'} dot={false}>
                      {p.source}
                    </Badge>
                  </td>
                  <td className="z-hide-md z-muted z-small z-clip">{p.detail}</td>
                  <td className="z-hide-sm z-muted z-small">{relativeTime(p.at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}

function DayTable({ days }: { days: DayStat[] }) {
  return (
    <div className="z-table-wrap z-daytable">
      <table className="z-table">
        <thead>
          <tr>
            <th scope="col">Date</th>
            <th scope="col">Visitors</th>
            <th scope="col">Page views</th>
          </tr>
        </thead>
        <tbody>
          {[...days].reverse().map((d) => (
            <tr key={d.date}>
              <td>{formatDay(d.date)}</td>
              <td className="z-num">{NUM.format(d.visitors)}</td>
              <td className="z-num">{NUM.format(d.views)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** One-series area chart with a crosshair readout on hover and keyboard focus. */
function AreaChart({ days, metric }: { days: DayStat[]; metric: Metric }) {
  const [active, setActive] = useState<number | null>(null)
  const W = 880
  const H = 240
  const pad = { top: 12, right: 12, bottom: 26, left: 40 }
  const values = days.map((d) => d[metric])
  const max = Math.max(...values)
  const step = max > 400 ? 200 : max > 200 ? 100 : max > 80 ? 40 : 20
  const top = Math.ceil(max / step) * step
  const x = (i: number) => pad.left + (i / Math.max(days.length - 1, 1)) * (W - pad.left - pad.right)
  const y = (v: number) => pad.top + (1 - v / top) * (H - pad.top - pad.bottom)
  const line = values.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join('')
  const area = `${line}L${x(values.length - 1).toFixed(1)},${y(0)}L${x(0).toFixed(1)},${y(0)}Z`
  const ticks = Array.from({ length: top / step + 1 }, (_, i) => i * step).filter((_, i, a) => a.length <= 6 || i % 2 === 0)
  const labelEvery = Math.ceil(days.length / 6)

  const onMove = (e: PointerEvent<SVGRectElement>) => {
    const rect = e.currentTarget.ownerSVGElement!.getBoundingClientRect()
    const px = ((e.clientX - rect.left) / rect.width) * W
    const i = Math.round(((px - pad.left) / (W - pad.left - pad.right)) * (days.length - 1))
    setActive(Math.min(Math.max(i, 0), days.length - 1))
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      setActive((a) => Math.min(Math.max((a ?? days.length - 1) + (e.key === 'ArrowRight' ? 1 : -1), 0), days.length - 1))
    }
  }

  const d = active != null ? days[active] : null
  const left = active != null ? (x(active) / W) * 100 : 0

  return (
    <div className="z-chart">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="z-chart__svg"
        role="img"
        aria-label={`${metric === 'visitors' ? 'Visitors' : 'Page views'} per day. Use the left and right arrow keys to read each day.`}
        tabIndex={0}
        onKeyDown={onKey}
        onFocus={() => setActive((a) => a ?? days.length - 1)}
        onBlur={() => setActive(null)}
      >
        <defs>
          <linearGradient id="z-area" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={INK} stopOpacity="0.22" />
            <stop offset="100%" stopColor={INK} stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.left} x2={W - pad.right} y1={y(t)} y2={y(t)} className={t === 0 ? 'z-chart__base' : 'z-chart__grid'} />
            <text x={pad.left - 8} y={y(t) + 4} className="z-chart__tick" textAnchor="end">
              {NUM.format(t)}
            </text>
          </g>
        ))}
        {days.map((day, i) =>
          i % labelEvery === 0 || i === days.length - 1 ? (
            <text key={day.date} x={x(i)} y={H - 6} className="z-chart__tick" textAnchor={i === 0 ? 'start' : i === days.length - 1 ? 'end' : 'middle'}>
              {SHORT.format(new Date(`${day.date}T12:00:00`))}
            </text>
          ) : null,
        )}
        <path d={area} fill="url(#z-area)" />
        <path d={line} fill="none" stroke={INK} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        {active != null && (
          <g>
            <line x1={x(active)} x2={x(active)} y1={pad.top} y2={y(0)} className="z-chart__cross" />
            <circle cx={x(active)} cy={y(values[active]!)} r="5" fill={INK} stroke="#ffffff" strokeWidth="2" />
          </g>
        )}
        <rect x={pad.left} y={0} width={W - pad.left - pad.right} height={H} fill="transparent" onPointerMove={onMove} onPointerLeave={() => setActive(null)} />
      </svg>
      {d && (
        <div className={cx('z-chart__tip', left > 60 && 'is-left')} style={{ left: `${left}%` }} role="status">
          <strong>{NUM.format(d[metric])}</strong>
          <span>
            <i style={{ background: INK }} aria-hidden="true" />
            {metric === 'visitors' ? 'visitors' : 'page views'}
          </span>
          <small>{formatDay(d.date)}</small>
        </div>
      )}
    </div>
  )
}
