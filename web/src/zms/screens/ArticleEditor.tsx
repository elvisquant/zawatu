import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { SITE } from '../../content/site'
import { ARTICLE_IDS } from '../catalog'
import { ImageField } from '../MediaPicker'
import { Markdown, readingMinutes, wordCount } from '../md'
import { nowIso, useStore } from '../store'
import type { Article, ArticleStatus, Lang } from '../types'
import {
  ARTICLE_STATUS,
  Badge,
  Btn,
  Card,
  ConfirmButton,
  EmptyState,
  Icon,
  IconBtn,
  Input,
  LangTabs,
  PageHead,
  SaveBar,
  Segmented,
  Select,
  StatusPill,
  TextArea,
  relativeTime,
  siteUrl,
  slugify,
  useDraft,
  useTitle,
  useToast,
} from '../ui'

export default function ArticleEditorRoute() {
  const { id } = useParams()
  return <ArticleEditor key={id ?? 'new'} id={id} />
}

type Tool = { icon: string; label: string; wrap?: [string, string]; prefix?: string }

const TOOLS: Tool[] = [
  { icon: 'hash', label: 'Heading', prefix: '## ' },
  { icon: 'bold', label: 'Bold', wrap: ['**', '**'] },
  { icon: 'italic', label: 'Italic', wrap: ['*', '*'] },
  { icon: 'list', label: 'Bulleted list', prefix: '- ' },
  { icon: 'message-square', label: 'Quote', prefix: '> ' },
  { icon: 'code', label: 'Code', wrap: ['`', '`'] },
  { icon: 'link', label: 'Link', wrap: ['[', '](https://)'] },
]

const today = () => new Date().toISOString().slice(0, 10)

function blankArticle(category: string): Article {
  return {
    id: '',
    slug: '',
    category,
    cover: '',
    author: SITE.founder,
    status: 'draft',
    published: today(),
    title: { en: '', fr: '' },
    summary: { en: '', fr: '' },
    body: { en: '', fr: '' },
    likes: 0,
    updatedAt: nowIso(),
  }
}

function ArticleEditor({ id }: { id?: string }) {
  const { state, commit } = useStore()
  const toast = useToast()
  const navigate = useNavigate()
  const isNew = !id
  const categories = useMemo(() => [...new Set(state.articles.map((a) => a.category))].sort(), [state.articles])
  const [blank] = useState(() => blankArticle(categories[0] ?? 'System Design'))
  const saved = isNew ? blank : state.articles.find((a) => a.id === id)
  const { draft, setDraft, dirty, discard } = useDraft<Article>(saved)
  const [lang, setLang] = useState<Lang>('en')
  const [mode, setMode] = useState<'write' | 'preview'>('write')
  const [titleError, setTitleError] = useState('')
  const area = useRef<HTMLTextAreaElement>(null)
  useTitle(isNew ? 'New article' : saved ? `Edit · ${saved.title.en || 'Untitled article'}` : 'Article not found')

  const save = (status?: ArticleStatus) => {
    if (!draft) return
    if (!draft.title.en.trim()) {
      setTitleError('Give the article an English title.')
      setLang('en')
      return
    }
    setTitleError('')
    let slug = slugify(draft.slug || draft.title.en)
    if (isNew) {
      const base = slug || 'article'
      slug = base
      for (let n = 2; state.articles.some((a) => a.slug === slug); n++) slug = `${base}-${n}`
    } else if (state.articles.some((a) => a.id !== draft.id && a.slug === slug)) {
      toast('Another article already uses this URL.', 'error')
      return
    }
    let nextStatus = status ?? draft.status
    if (status === 'published' && draft.published > today()) nextStatus = 'scheduled'
    const next: Article = { ...draft, id: isNew ? slug : draft.id, slug, status: nextStatus, updatedAt: nowIso() }
    commit((s) => ({ ...s, articles: isNew ? [next, ...s.articles] : s.articles.map((a) => (a.id === next.id ? next : a)) }), {
      area: 'journal',
      action: isNew ? 'Created article' : nextStatus === 'published' && status ? 'Published article' : nextStatus === 'scheduled' && status ? 'Scheduled article' : 'Saved article',
      target: next.title.en,
      link: `/zms/journal/${next.id}/`,
    })
    toast(status ? (nextStatus === 'scheduled' ? `Scheduled for ${draft.published}` : 'Article published') : isNew ? 'Article created' : 'Changes saved')
    if (isNew) navigate(`/zms/journal/${next.id}/`, { replace: true })
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault()
        save()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  })

  if (!saved || !draft) {
    return (
      <div className="z-page">
        <EmptyState icon="edit-2" title="This article does not exist" text="It may have been deleted." action={<Btn to="/zms/journal/">Back to the journal</Btn>} />
      </div>
    )
  }

  const set = <K extends keyof Article>(key: K, value: Article[K]) => setDraft((d) => (d ? { ...d, [key]: value } : d))
  const setLocal = (key: 'title' | 'summary' | 'body', value: string) => setDraft((d) => (d ? { ...d, [key]: { ...d[key], [lang]: value } } : d))

  const applyTool = (tool: Tool) => {
    const el = area.current
    if (!el) return
    const { selectionStart: a, selectionEnd: b, value } = el
    let next: string
    let cursor: [number, number]
    if (tool.wrap) {
      const chosen = value.slice(a, b) || tool.label.toLowerCase()
      next = value.slice(0, a) + tool.wrap[0] + chosen + tool.wrap[1] + value.slice(b)
      cursor = [a + tool.wrap[0].length, a + tool.wrap[0].length + chosen.length]
    } else {
      const lineStart = value.lastIndexOf('\n', a - 1) + 1
      next = value.slice(0, lineStart) + tool.prefix + value.slice(lineStart)
      cursor = [a + tool.prefix!.length, b + tool.prefix!.length]
    }
    setLocal('body', next)
    requestAnimationFrame(() => {
      el.focus()
      el.setSelectionRange(...cursor)
    })
  }

  const live = !isNew && ARTICLE_IDS.includes(saved.slug) && saved.status === 'published'
  const body = draft.body[lang]
  const comments = state.comments.filter((c) => c.articleId === draft.id)
  const pending = comments.filter((c) => c.status === 'pending').length
  const publishLabel = draft.published > today() ? 'Schedule' : draft.status === 'published' && !isNew ? (dirty ? 'Publish changes' : 'Published') : 'Publish'
  const slugPreview = slugify(draft.slug || draft.title.en) || 'article-url'

  return (
    <div className="z-page">
      <PageHead
        back={{ to: '/zms/journal/', label: 'Journal' }}
        title={
          <span className="z-titleline">
            {isNew ? 'New article' : draft.title[lang] || draft.title.en || 'Untitled article'}
            {!isNew && <StatusPill map={ARTICLE_STATUS} value={draft.status} />}
            {dirty && !isNew && <Badge tone="amber" dot={false}>Unsaved</Badge>}
          </span>
        }
        desc={isNew ? 'Nothing is created until you save.' : `/blog/${draft.slug}/ · Last saved ${relativeTime(saved.updatedAt)}`}
        actions={
          <>
            {live && (
              <Btn variant="ghost" icon="external-link" href={siteUrl(`${lang === 'fr' ? 'fr/' : ''}blog/${saved.slug}/`)}>
                View live
              </Btn>
            )}
            <Btn icon="save" onClick={() => save()} disabled={!dirty}>
              {isNew ? 'Save draft' : 'Save'}
            </Btn>
            <Btn variant="primary" icon="check" onClick={() => save('published')} disabled={!isNew && !dirty && draft.status === 'published'}>
              {publishLabel}
            </Btn>
          </>
        }
      />

      <div className="z-grid z-grid--editor">
        <Card className="z-writer">
          <div className="z-writer__top">
            <LangTabs value={lang} onChange={setLang} missing={{ fr: !isNew && (!draft.title.fr.trim() || !draft.body.fr.trim()) }} />
            <span className="z-muted z-small">
              {wordCount(body)} words · {readingMinutes(body)} min read
            </span>
          </div>
          <input className="z-input z-input--title" value={draft.title[lang]} onChange={(e) => setLocal('title', e.target.value)} placeholder={lang === 'fr' ? 'Titre de l’article' : 'Article title'} aria-label="Title" autoFocus={isNew} />
          {titleError && <p className="z-field__error">{titleError}</p>}
          <TextArea label="Summary" hint="Shown on the journal page and in search results." counter={220} rows={2} value={draft.summary[lang]} onChange={(e) => setLocal('summary', e.target.value)} />
          <div className="z-mdedit">
            <div className="z-mdedit__bar">
              <div className="z-mdedit__tools" role="toolbar" aria-label="Formatting">
                {TOOLS.map((t) => (
                  <IconBtn key={t.label} icon={t.icon} label={t.label} onClick={() => applyTool(t)} disabled={mode === 'preview'} size={15} />
                ))}
              </div>
              <Segmented
                label="Editor mode"
                value={mode}
                onChange={setMode}
                options={[
                  ['write', 'Write'],
                  ['preview', 'Preview'],
                ]}
              />
            </div>
            {mode === 'write' ? (
              <textarea ref={area} className="z-mdedit__area" value={body} onChange={(e) => setLocal('body', e.target.value)} placeholder={lang === 'fr' ? 'Rédigez en Markdown… (## pour un titre, - pour une liste)' : 'Write in Markdown… (## for a heading, - for a list)'} aria-label="Article body" spellCheck />
            ) : (
              <div className="z-mdedit__preview">{body.trim() ? <Markdown source={body} /> : <p className="z-muted">Nothing to preview yet.</p>}</div>
            )}
          </div>
        </Card>

        <div className="z-stack">
          <Card title="Publishing">
            <div className="z-form">
              <Select
                label="Status"
                value={draft.status}
                onChange={(e) => set('status', e.target.value as ArticleStatus)}
                options={[
                  ['draft', 'Draft'],
                  ['scheduled', 'Scheduled'],
                  ['published', 'Published'],
                ]}
              />
              <Input label="Publication date" type="date" value={draft.published} onChange={(e) => set('published', e.target.value)} hint={draft.published > today() ? 'A future date schedules the article.' : undefined} />
              <Input label="Author" value={draft.author} onChange={(e) => set('author', e.target.value)} />
            </div>
          </Card>
          <Card title="Details">
            <div className="z-form">
              <div className="z-field">
                <label className="z-field__label" htmlFor="ae-slug">
                  URL
                </label>
                <span className="z-prefix">
                  <span>/blog/</span>
                  <input id="ae-slug" className="z-input" value={isNew ? draft.slug : draft.slug} placeholder={slugPreview} onChange={(e) => set('slug', e.target.value)} disabled={!isNew && ARTICLE_IDS.includes(saved.id)} />
                </span>
                {!isNew && ARTICLE_IDS.includes(saved.id) && <p className="z-field__hint">Published articles keep their URL so links keep working.</p>}
              </div>
              <Input label="Category" list="zms-categories" value={draft.category} onChange={(e) => set('category', e.target.value)} hint="Choose one or type a new category." />
              <datalist id="zms-categories">
                {categories.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>
          </Card>
          <Card title="Cover image">
            <ImageField label="Cover" value={draft.cover} onChange={(src) => set('cover', src)} />
          </Card>
          {!isNew && (
            <Card title="Engagement" desc="Sample numbers until the backend collects real ones.">
              <div className="z-engage">
                <div>
                  <Icon name="heart" size={16} />
                  <strong>{draft.likes}</strong>
                  <span>likes</span>
                </div>
                <div>
                  <Icon name="message-circle" size={16} />
                  <strong>{comments.length}</strong>
                  <span>comments</span>
                </div>
              </div>
              <Link to={`/zms/comments/?article=${draft.id}`} className="z-linkbtn z-small">
                {pending ? `Review ${pending} pending ${pending === 1 ? 'comment' : 'comments'}` : 'Open comments'}
              </Link>
            </Card>
          )}
          {!isNew && (
            <Card className="z-card--danger">
              <div className="z-dangerrow">
                <p className="z-muted z-small">Remove this article in both languages.</p>
                <ConfirmButton
                  title="Delete this article?"
                  text="It is removed in both languages, together with its comments."
                  onConfirm={() => {
                    commit((s) => ({ ...s, articles: s.articles.filter((a) => a.id !== draft.id), comments: s.comments.filter((c) => c.articleId !== draft.id) }), {
                      area: 'journal',
                      action: 'Deleted article',
                      target: draft.title.en || 'Untitled article',
                    })
                    toast('Article deleted')
                    navigate('/zms/journal/')
                  }}
                />
              </div>
            </Card>
          )}
        </div>
      </div>

      <SaveBar dirty={dirty} onDiscard={discard} onSave={() => save()} saveLabel={isNew ? 'Save draft' : 'Save changes'} />
    </div>
  )
}
