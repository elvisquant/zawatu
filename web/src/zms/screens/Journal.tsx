import { useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { SITE } from '../../content/site'
import { ARTICLE_IDS } from '../catalog'
import { nowIso, useStore } from '../store'
import type { Article, ArticleStatus } from '../types'
import {
  ARTICLE_STATUS,
  Btn,
  Card,
  ConfirmModal,
  EmptyState,
  Icon,
  IconBtn,
  Input,
  Modal,
  PageHead,
  SearchInput,
  Select,
  StatusPill,
  Tabs,
  cx,
  formatDay,
  mediaUrl,
  siteUrl,
  slugify,
  useTitle,
  useToast,
} from '../ui'
import { readingMinutes } from '../md'

export default function Journal() {
  useTitle('Journal')
  const { state, commit } = useStore()
  const toast = useToast()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [tab, setTab] = useState<'all' | ArticleStatus>('all')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [deleting, setDeleting] = useState<Article | null>(null)

  const categories = useMemo(() => [...new Set(state.articles.map((a) => a.category))].sort(), [state.articles])
  const counts = { all: state.articles.length, published: 0, draft: 0, scheduled: 0 }
  for (const a of state.articles) counts[a.status]++

  const rows = [...state.articles]
    .sort((a, b) => (b.published || '').localeCompare(a.published || '') || b.updatedAt.localeCompare(a.updatedAt))
    .filter((a) => {
      if (tab !== 'all' && a.status !== tab) return false
      if (category !== 'all' && a.category !== category) return false
      const q = query.trim().toLowerCase()
      return !q || a.title.en.toLowerCase().includes(q) || a.title.fr.toLowerCase().includes(q) || a.summary.en.toLowerCase().includes(q)
    })

  const closeNew = () => {
    params.delete('new')
    setParams(params, { replace: true })
  }

  return (
    <div className="z-page">
      <PageHead
        eyebrow="Content"
        title="Journal"
        desc="Engineering notes and analyses published on zawatu.com/blog."
        actions={
          <Btn variant="primary" icon="plus" onClick={() => setParams({ new: '1' })}>
            New article
          </Btn>
        }
      />
      <Card pad={false}>
        <div className="z-toolbar">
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
          <div className="z-toolbar__right">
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
          <EmptyState icon="edit-2" title="No articles match" text="Change the filters or write a new article." action={<Btn icon="plus" onClick={() => setParams({ new: '1' })}>New article</Btn>} />
        ) : (
          <ul className="z-articles">
            {rows.map((a) => (
              <li key={a.id} className="z-article">
                <Link to={`/zms/journal/${a.id}/`} className="z-article__main">
                  <span className="z-thumb z-article__cover">{a.cover ? <img src={mediaUrl(a.cover)} alt="" loading="lazy" /> : <Icon name="image" size={18} />}</span>
                  <span className="z-article__text">
                    <strong>{a.title.en || 'Untitled article'}</strong>
                    <span className="z-article__summary">{a.summary.en || 'No summary yet.'}</span>
                    <span className="z-article__meta">
                      <span className="z-chip">{a.category}</span>
                      <span>{a.published ? formatDay(a.published) : 'No date'}</span>
                      <span>{readingMinutes(a.body.en)} min read</span>
                      <span className={cx('z-chip', !a.title.fr.trim() && 'z-chip--warn')}>FR</span>
                    </span>
                  </span>
                </Link>
                <div className="z-article__side">
                  <StatusPill map={ARTICLE_STATUS} value={a.status} />
                  <div className="z-rowactions">
                    <IconBtn icon="edit-2" label={`Edit ${a.title.en}`} onClick={() => navigate(`/zms/journal/${a.id}/`)} />
                    {a.status === 'published' && ARTICLE_IDS.includes(a.slug) && <Btn variant="ghost" size="sm" icon="external-link" href={siteUrl(`blog/${a.slug}/`)} aria-label="View on the site" title="View on site" />}
                    <IconBtn icon="trash-2" tone="danger" label={`Delete ${a.title.en}`} onClick={() => setDeleting(a)} />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {params.get('new') === '1' && <NewArticleModal categories={categories} onClose={closeNew} onCreated={(id) => navigate(`/zms/journal/${id}/`)} />}
      {deleting && (
        <ConfirmModal
          title={`Delete “${deleting.title.en || 'Untitled article'}”?`}
          text="The article will be removed from this workspace in both languages. This cannot be undone."
          onConfirm={() => {
            commit((s) => ({ ...s, articles: s.articles.filter((x) => x.id !== deleting.id) }), { area: 'journal', action: 'Deleted article', target: deleting.title.en })
            toast('Article deleted')
          }}
          onClose={() => setDeleting(null)}
        />
      )}
    </div>
  )
}

function NewArticleModal({ categories, onClose, onCreated }: { categories: string[]; onClose: () => void; onCreated: (id: string) => void }) {
  const { state, commit } = useStore()
  const toast = useToast()
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState(categories[0] ?? 'System Design')
  const [submitted, setSubmitted] = useState(false)
  const base = slugify(title)
  const error = !title.trim() ? 'Give the article a working title.' : !base ? 'The title needs at least one letter or number.' : ''

  const create = () => {
    setSubmitted(true)
    if (error) return
    let slug = base
    for (let n = 2; state.articles.some((a) => a.slug === slug); n++) slug = `${base}-${n}`
    const article: Article = {
      id: slug,
      slug,
      category,
      cover: '',
      author: SITE.founder,
      status: 'draft',
      published: new Date().toISOString().slice(0, 10),
      title: { en: title.trim(), fr: '' },
      summary: { en: '', fr: '' },
      body: { en: '## First heading\n\nStart writing here.', fr: '' },
      updatedAt: nowIso(),
    }
    commit((s) => ({ ...s, articles: [article, ...s.articles] }), { area: 'journal', action: 'Started article', target: article.title.en, link: `/zms/journal/${slug}/` })
    toast('Draft created')
    onCreated(slug)
  }

  return (
    <Modal
      title="New article"
      desc="It starts as a draft. Add the French version whenever it is ready."
      onClose={onClose}
      footer={
        <>
          <Btn onClick={onClose}>Cancel</Btn>
          <Btn variant="primary" icon="edit-2" onClick={create}>
            Start writing
          </Btn>
        </>
      }
    >
      <form
        className="z-form"
        onSubmit={(e) => {
          e.preventDefault()
          create()
        }}
      >
        <Input label="Working title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Recovery objectives before backups" error={submitted ? error : ''} hint={base ? `zawatu.com/blog/${base}/` : undefined} />
        <Select label="Category" value={category} onChange={(e) => setCategory(e.target.value)} options={categories.map((c) => [c, c])} />
        <button type="submit" hidden />
      </form>
    </Modal>
  )
}
