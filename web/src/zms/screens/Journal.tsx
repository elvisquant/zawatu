import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { readingMinutes } from '../md'
import { useStore } from '../store'
import type { Article, ArticleStatus } from '../types'
import { ARTICLE_STATUS, Btn, EmptyState, Icon, PageHead, SearchInput, StatusPill, Tabs, formatDay, mediaUrl, useTitle } from '../ui'

export default function Journal() {
  useTitle('Journal')
  const { state } = useStore()
  const [tab, setTab] = useState<'all' | ArticleStatus>('all')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')

  const categories = useMemo(() => [...new Set(state.articles.map((a) => a.category))].sort(), [state.articles])
  const counts = { all: state.articles.length, published: 0, draft: 0, scheduled: 0 }
  for (const a of state.articles) counts[a.status]++
  const commentCount = (id: string) => state.comments.filter((c) => c.articleId === id && c.status !== 'hidden').length

  const rows = [...state.articles]
    .sort((a, b) => (b.published || '').localeCompare(a.published || '') || b.updatedAt.localeCompare(a.updatedAt))
    .filter((a) => {
      if (tab !== 'all' && a.status !== tab) return false
      if (category !== 'all' && a.category !== category) return false
      const q = query.trim().toLowerCase()
      return !q || a.title.en.toLowerCase().includes(q) || a.title.fr.toLowerCase().includes(q) || a.summary.en.toLowerCase().includes(q)
    })

  return (
    <div className="z-page">
      <PageHead
        title="Journal"
        desc="Engineering notes and analyses published on zawatu.com/blog."
        actions={
          <Btn variant="primary" icon="plus" to="/zms/journal/new/">
            New article
          </Btn>
        }
      />

      <div className="z-filterbar">
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            ['all', 'All', counts.all],
            ['published', 'Published', counts.published],
            ['draft', 'Drafts', counts.draft],
            ['scheduled', 'Scheduled', counts.scheduled],
          ]}
        />
        <div className="z-filterbar__right">
          <SearchInput value={query} onChange={setQuery} placeholder="Search articles" />
          <span className="z-select z-select--inline">
            <select className="z-input" value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by category">
              <option value="all">All categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <Icon name="chevron-down" size={15} />
          </span>
        </div>
      </div>

      {rows.length === 0 ? (
        <EmptyState icon="edit-2" title="No articles match" text="Change the filters or write a new article." action={<Btn icon="plus" to="/zms/journal/new/">New article</Btn>} />
      ) : (
        <div className="z-cards">
          {rows.map((a) => (
            <ArticleCard key={a.id} article={a} comments={commentCount(a.id)} />
          ))}
        </div>
      )}
    </div>
  )
}

function ArticleCard({ article: a, comments }: { article: Article; comments: number }) {
  return (
    <Link to={`/zms/journal/${a.id}/`} className="z-acard">
      <span className="z-acard__cover">
        {a.cover ? <img src={mediaUrl(a.cover)} alt="" loading="lazy" /> : <Icon name="image" size={22} />}
        <span className="z-acard__category">{a.category}</span>
      </span>
      <span className="z-acard__body">
        <span className="z-acard__top">
          <StatusPill map={ARTICLE_STATUS} value={a.status} />
          <span className="z-muted z-small">{a.published ? formatDay(a.published) : 'No date'}</span>
        </span>
        <strong className="z-acard__title">{a.title.en || 'Untitled article'}</strong>
        <span className="z-acard__summary">{a.summary.en || 'No summary yet.'}</span>
        <span className="z-acard__foot">
          <span title="Reading time">
            <Icon name="clock" size={13} />
            {readingMinutes(a.body.en)} min
          </span>
          <span title="Likes">
            <Icon name="heart" size={13} />
            {a.likes}
          </span>
          <span title="Comments">
            <Icon name="message-circle" size={13} />
            {comments}
          </span>
          <span className={a.title.fr.trim() ? 'z-acard__lang' : 'z-acard__lang is-warn'} title={a.title.fr.trim() ? 'French version available' : 'French version missing'}>
            FR
          </span>
        </span>
      </span>
    </Link>
  )
}
