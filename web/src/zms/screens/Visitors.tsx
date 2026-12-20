import { useMemo, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { Link, useSearchParams } from 'react-router'
import { COUNTRIES, COUNTRY_SHARE, PAGE_SHARE, SOURCE_SHARE, previousTraffic, sampleContacts, sampleTraffic, type Contact, type DayStat } from '../sample'
import { useStore } from '../store'
import { Badge, Btn, Card, Icon, PageHead, SearchInput, Segmented, cx, formatDay, relativeTime, useTitle, useToast } from '../ui'

/** Chart ink: the site's sage, raised to pass the chroma check (validated with the dataviz validator). */
const INK = '#678a3c'
const NUM = new Intl.NumberFormat('en-GB')
const SHORT = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' })

type Period = 7 | 30 | 90
type Metric = 'visitors' | 'views'

const sum = (days: DayStat[], key: Metric) => days.reduce((n, d) => n + d[key], 0)
const change = (now: number, before: number) => (before ? Math.round(((now - before) / before) * 100) : 0)

/** The period lives in the URL (?period=7|30|90), so it follows you between the Visitors pages. */
function usePeriod(): [Period, (p: Period) => void, string] {
  const [params, setParams] = useSearchParams()
  const raw = Number(params.get('period'))
  const period: Period = raw === 7 || raw === 90 ? raw : 30
  const set = (p: Period) => setParams(p === 30 ? {} : { period: String(p) }, { replace: true })
  return [period, set, period === 30 ? '' : `?period=${period}`]
}

function useTraffic(period: Period) {
  const days = useMemo(() => sampleTraffic(period), [period])
  const before = useMemo(() => previousTraffic(period), [period])
  return { days, before, visitors: sum(days, 'visitors'), views: sum(days, 'views') }
}

function useContacts(): Contact[] {
  const { state } = useStore()
  return useMemo(() => sampleContacts(state.comments, (id) => state.articles.find((a) => a.id === id)?.title.en ?? 'Deleted article'), [state.comments, state.articles])
}

function Header({ title, desc }: { title: string; desc: string }) {
  return (
    <PageHead
      title={
        <span className="z-titleline">
          {title}
          <Badge tone="blue" dot={false}>
            Sample data
          </Badge>
        </span>
      }
      desc={desc}
    />
  )
}

function PeriodBar({ period, setPeriod }: { period: Period; setPeriod: (p: Period) => void }) {
  return (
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
  )
}

function Kpi({ icon, label, value, delta, period, to }: { icon: string; label: string; value: string; delta?: number; period: Period; to?: string }) {
  const body = (
    <>
      <span className="z-stat__icon" aria-hidden="true">
        <Icon name={icon} size={18} />
      </span>
      <span className="z-stat__label">{label}</span>
      <span className="z-stat__value">{value}</span>
      <span className="z-stat__sub">
        {delta == null ? (
          `In the last ${period} days`
        ) : (
          <span className={cx('z-delta', delta < 0 && 'is-down')}>
            <Icon name={delta < 0 ? 'arrow-down' : 'arrow-up'} size={12} />
            {Math.abs(delta)}% vs previous {period} days
          </span>
        )}
      </span>
    </>
  )
  return to ? (
    <Link to={to} className="z-stat">
      {body}
    </Link>
  ) : (
    <div className="z-stat z-stat--static">{body}</div>
  )
}

/* ---------- Visitors ---------- */

export default function Visitors() {
  useTitle('Visitors')
  const [period, setPeriod, q] = usePeriod()
  const { days, before, visitors, views } = useTraffic(period)
  const contacts = useContacts()
  const [table, setTable] = useState(false)

  return (
    <div className="z-page">
      <Header title="Visitors" desc="How many people visit zawatu.com, and how they arrive." />
      <PeriodBar period={period} setPeriod={setPeriod} />
      <div className="z-stats">
        <Kpi icon="users" label="Visitors" value={NUM.format(visitors)} delta={change(visitors, sum(before, 'visitors'))} period={period} />
        <Kpi icon="eye" label="Page views" value={NUM.format(views)} delta={change(views, sum(before, 'views'))} period={period} to={`/zms/visitors/page-views/${q}`} />
        <Kpi icon="globe" label="Countries" value={String(COUNTRY_SHARE.length)} period={period} to={`/zms/visitors/countries/${q}`} />
        <Kpi icon="mail" label="People with an email" value={String(new Set(contacts.map((c) => c.email)).size)} period={period} to={`/zms/visitors/people/${q}`} />
      </div>
      <Card title="Visitors per day" actions={<TableToggle table={table} setTable={setTable} />}>
        {table ? <DayTable days={days} /> : <AreaChart days={days} metric="visitors" />}
      </Card>
      <div className="z-grid z-grid--half">
        <Card title="How people arrive">
          <Bars rows={SOURCE_SHARE.map(([name, share]) => ({ key: name, name, value: `${Math.round(share * 100)}%`, share }))} />
        </Card>
        <Card title="Top countries" actions={<Btn size="sm" variant="ghost" iconEnd="chevron-right" to={`/zms/visitors/countries/${q}`}>All countries</Btn>}>
          <Bars rows={COUNTRY_SHARE.slice(0, 5).map(([code, share]) => ({ key: code, code, name: COUNTRIES[code]!, value: NUM.format(Math.round(visitors * share)), sub: `${Math.round(share * 100)}%`, share }))} />
        </Card>
      </div>
    </div>
  )
}

/* ---------- Page views ---------- */

export function PageViews() {
  useTitle('Page views')
  const [period, setPeriod] = usePeriod()
  const { days, before, visitors, views } = useTraffic(period)
  const [table, setTable] = useState(false)
  const top = PAGE_SHARE[0]!

  return (
    <div className="z-page">
      <Header title="Page views" desc="Which pages people read, and how many pages each visit includes." />
      <PeriodBar period={period} setPeriod={setPeriod} />
      <div className="z-stats z-stats--3">
        <Kpi icon="eye" label="Page views" value={NUM.format(views)} delta={change(views, sum(before, 'views'))} period={period} />
        <Kpi icon="layers" label="Pages per visit" value={(views / Math.max(visitors, 1)).toFixed(1)} period={period} />
        <Kpi icon="star" label="Most read" value={`${Math.round(top[2] * 100)}%`} period={period} />
      </div>
      <Card title="Page views per day" actions={<TableToggle table={table} setTable={setTable} />}>
        {table ? <DayTable days={days} /> : <AreaChart days={days} metric="views" />}
      </Card>
      <Card title="Most visited pages" desc={`Share of all page views, last ${period} days`}>
        <ol className="z-toplist">
          {PAGE_SHARE.map(([title, path, share], i) => (
            <li key={path}>
              <span className="z-toplist__rank">{i + 1}</span>
              <span className="z-toplist__text">
                <strong>{title}</strong>
                <small>{path}</small>
              </span>
              <span className="z-toplist__bar" aria-hidden="true">
                <span style={{ width: `${(share / PAGE_SHARE[0]![2]) * 100}%`, background: INK }} />
              </span>
              <span className="z-toplist__value">
                {NUM.format(Math.round(views * share))}
                <small>{Math.round(share * 100)}%</small>
              </span>
            </li>
          ))}
        </ol>
      </Card>
    </div>
  )
}

/* ---------- Countries ---------- */

export function Countries() {
  useTitle('Countries')
  const [period, setPeriod] = usePeriod()
  const { visitors, views } = useTraffic(period)
  const contacts = useContacts()
  const top = COUNTRY_SHARE[0]!

  return (
    <div className="z-page">
      <Header title="Countries" desc="Where visitors are, by share of visits." />
      <PeriodBar period={period} setPeriod={setPeriod} />
      <div className="z-stats z-stats--3">
        <Kpi icon="globe" label="Countries" value={String(COUNTRY_SHARE.length)} period={period} />
        <Kpi icon="map-pin" label="Top country" value={COUNTRIES[top[0]]!} period={period} />
        <Kpi icon="percent" label="From the top country" value={`${Math.round(top[1] * 100)}%`} period={period} />
      </div>
      <Card pad={false} title="Visitors by country" desc={`Last ${period} days`}>
        <div className="z-table-wrap">
          <table className="z-table">
            <thead>
              <tr>
                <th scope="col">Country</th>
                <th scope="col" className="z-hide-sm">
                  Share
                </th>
                <th scope="col">Visitors</th>
                <th scope="col" className="z-hide-md">
                  Page views
                </th>
                <th scope="col" className="z-hide-md">
                  People with an email
                </th>
              </tr>
            </thead>
            <tbody>
              {COUNTRY_SHARE.map(([code, share]) => (
                <tr key={code}>
                  <td>
                    <span className="z-countrycell">
                      <span className="z-country">{code}</span>
                      {COUNTRIES[code]}
                    </span>
                  </td>
                  <td className="z-hide-sm">
                    <span className="z-sharebar">
                      <span className="z-hbar__track" aria-hidden="true">
                        <span style={{ width: `${(share / top[1]) * 100}%`, background: INK }} />
                      </span>
                      <small>{Math.round(share * 100)}%</small>
                    </span>
                  </td>
                  <td className="z-num">{NUM.format(Math.round(visitors * share))}</td>
                  <td className="z-num z-hide-md">{NUM.format(Math.round(views * share))}</td>
                  <td className="z-num z-hide-md">{new Set(contacts.filter((c) => c.country === code).map((c) => c.email)).size}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}

/* ---------- People with an email ---------- */

export function People() {
  useTitle('People with an email')
  const contacts = useContacts()
  const toast = useToast()
  const [query, setQuery] = useState('')
  const [source, setSource] = useState<'all' | Contact['source']>('all')

  const people = contacts.filter((c) => {
    if (source !== 'all' && c.source !== source) return false
    const q = query.trim().toLowerCase()
    return !q || c.name.toLowerCase().includes(q) || c.email.includes(q) || (COUNTRIES[c.country] ?? '').toLowerCase().includes(q)
  })

  const exportCsv = () => {
    const rows = [['Name', 'Email', 'Country', 'Source', 'Detail', 'Date'], ...people.map((p) => [p.name, p.email, COUNTRIES[p.country] ?? p.country, p.source, p.detail, p.at.slice(0, 10)])]
    const csv = rows.map((r) => r.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(',')).join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    a.download = 'zawatu-contacts-sample.csv'
    a.click()
    URL.revokeObjectURL(a.href)
    toast(`Exported ${people.length} people to CSV`)
  }

  return (
    <div className="z-page">
      <Header title="People with an email" desc="Only people who wrote a comment or sent an enquiry. Anonymous visitors have no email." />
      <div className="z-filterbar">
        <Segmented
          label="Source"
          value={source}
          onChange={setSource}
          options={[
            ['all', `All (${contacts.length})`],
            ['Comment', 'Comments'],
            ['Enquiry', 'Enquiries'],
          ]}
        />
        <div className="z-filterbar__right">
          <SearchInput value={query} onChange={setQuery} placeholder="Search name, email or country" />
          <Btn icon="download" onClick={exportCsv}>
            Export CSV
          </Btn>
        </div>
      </div>
      <Card pad={false}>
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
              {people.length === 0 && (
                <tr>
                  <td colSpan={5} className="z-muted">
                    Nobody matches this search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}

/* ---------- Pieces ---------- */

function TableToggle({ table, setTable }: { table: boolean; setTable: (v: boolean) => void }) {
  return (
    <Btn size="sm" variant="ghost" icon={table ? 'bar-chart-2' : 'list'} onClick={() => setTable(!table)}>
      {table ? 'Chart' : 'Table'}
    </Btn>
  )
}

function Bars({ rows }: { rows: { key: string; name: string; code?: string; value: string; sub?: string; share: number }[] }) {
  const max = Math.max(...rows.map((r) => r.share))
  return (
    <ul className={cx('z-hbars', !rows.some((r) => r.code) && 'z-hbars--compact')}>
      {rows.map((r) => (
        <li key={r.key} className="z-hbar" title={`${r.name}: ${r.value}${r.sub ? ` (${r.sub})` : ''}`}>
          {r.code && <span className="z-country">{r.code}</span>}
          <span className="z-hbar__name">{r.name}</span>
          <span className="z-hbar__track" aria-hidden="true">
            <span style={{ width: `${(r.share / max) * 100}%`, background: INK }} />
          </span>
          <span className="z-hbar__value">
            <strong>{r.value}</strong>
            {r.sub && <small>{r.sub}</small>}
          </span>
        </li>
      ))}
    </ul>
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
  const pad = { top: 12, right: 12, bottom: 26, left: 44 }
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
  const label = metric === 'visitors' ? 'visitors' : 'page views'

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
          <linearGradient id={`z-area-${metric}`} x1="0" x2="0" y1="0" y2="1">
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
        <path d={area} fill={`url(#z-area-${metric})`} />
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
            {label}
          </span>
          <small>{formatDay(d.date)}</small>
        </div>
      )}
    </div>
  )
}
