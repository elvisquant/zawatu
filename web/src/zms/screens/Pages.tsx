import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { plain, withEm } from '../../components/ui'
import { useStore } from '../store'
import type { PageStatus, SitePage } from '../types'
import { EmptyState, Icon, PAGE_STATUS, PageHead, SearchInput, StatusPill, Tabs, cx, relativeTime, siteUrl, useTitle } from '../ui'

/** True when a visible block has English text but no French text. */
export function missingFrench(page: SitePage): boolean {
  return page.sections.some((b) => b.visible && (['eyebrow', 'title', 'body'] as const).some((k) => b.content.en[k].trim() && !b.content.fr[k].trim()))
}

export default function Pages() {
  useTitle('Pages')
  const { state } = useStore()
  const [tab, setTab] = useState<'all' | PageStatus>('all')
  const [query, setQuery] = useState('')

  const counts = useMemo(() => {
    const c = { all: state.pages.length, published: 0, draft: 0, hidden: 0 }
    for (const p of state.pages) c[p.status]++
    return c
  }, [state.pages])

  const rows = state.pages.filter((p) => {
    if (tab !== 'all' && p.status !== tab) return false
    const q = query.trim().toLowerCase()
    return !q || p.title.en.toLowerCase().includes(q) || p.title.fr.toLowerCase().includes(q) || p.path.includes(q)
  })

  return (
    <div className="z-page">
      <PageHead title="Pages" desc="The pages of zawatu.com. Open one to edit its sections in English and French." />

      <div className="z-filterbar">
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            ['all', 'All', counts.all],
            ['published', 'Published', counts.published],
            ['draft', 'Drafts', counts.draft],
            ['hidden', 'Hidden', counts.hidden],
          ]}
        />
        <SearchInput value={query} onChange={setQuery} placeholder="Search pages" />
      </div>

      {rows.length === 0 ? (
        <EmptyState icon="file" title="No pages match" text="Try another filter or search." />
      ) : (
        <div className="z-cards">
          {rows.map((p) => (
            <PageCard key={p.id} page={p} />
          ))}
        </div>
      )}
    </div>
  )
}

function PageCard({ page }: { page: SitePage }) {
  const hero = page.sections.find((b) => b.visible && b.type === 'hero') ?? page.sections.find((b) => b.visible)
  const c = hero?.content.en
  const visible = page.sections.filter((b) => b.visible).length
  const frMissing = missingFrench(page)
  return (
    <article className="z-pcard">
      <Link to={`/zms/pages/${page.id}/`} className="z-pcard__link" aria-label={`Edit ${page.title.en}`}>
        <span className="z-pcard__thumb" aria-hidden="true">
          <span className="z-pcard__band" />
          <span className="z-pcard__nav">
            <i />
            <i />
            <i />
          </span>
          {c?.eyebrow && <span className="z-pcard__eyebrow">{c.eyebrow}</span>}
          <span className="z-pcard__heading">{c?.title ? withEm(c.title) : page.title.en}</span>
          {c?.ctaLabel && <span className="z-pcard__cta">{plain(c.ctaLabel)}</span>}
        </span>
        <span className="z-pcard__body">
          <span className="z-pcard__top">
            <strong>{page.title.en}</strong>
            <StatusPill map={PAGE_STATUS} value={page.status} />
          </span>
          <span className="z-pcard__path">/{page.path}</span>
          <span className="z-pcard__meta">
            <span>
              <Icon name="layers" size={13} />
              {visible} sections
            </span>
            <span className={cx(frMissing && 'is-warn')} title={frMissing ? 'Some French text is missing' : 'French version complete'}>
              <Icon name="globe" size={13} />
              {frMissing ? 'FR incomplete' : 'EN · FR'}
            </span>
            <span>
              <Icon name="clock" size={13} />
              {relativeTime(page.updatedAt)}
            </span>
          </span>
        </span>
      </Link>
      {page.status === 'published' && (
        <a className="z-pcard__live" href={siteUrl(page.path)} target="_blank" rel="noopener noreferrer" aria-label={`View ${page.title.en} on the site`} title="View on site">
          <Icon name="external-link" size={14} />
        </a>
      )}
    </article>
  )
}
