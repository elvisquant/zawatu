import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import type { FeatherName } from '../../components/FeatherIcon'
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
  ConfirmModal,
  EmptyState,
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
  return <ArticleEditor key={id} id={id} />
}

type Tool = { icon: FeatherName; label: string; wrap?: [string, string]; prefix?: string }

const TOOLS: Tool[] = [
  { icon: 'hash', label: 'Heading', prefix: '## ' },
  { icon: 'bold', label: 'Bold', wrap: ['**', '**'] },
  { icon: 'italic', label: 'Italic', wrap: ['*', '*'] },
  { icon: 'list', label: 'Bulleted list', prefix: '- ' },
  { icon: 'message-square', label: 'Quote', prefix: '> ' },
  { icon: 'code', label: 'Code', wrap: ['`', '`'] },
  { icon: 'link', label: 'Link', wrap: ['[', '](https://)'] },
]

function ArticleEditor({ id }: { id?: string }) {
  const { state, commit } = useStore()
  const toast = useToast()
  const navigate = useNavigate()
  const saved = state.articles.find((a) => a.id === id)
  const { draft, setDraft, dirty, discard } = useDraft<Article>(saved)
  const [lang, setLang] = useState<Lang>('en')
  const [mode, setMode] = useState<'write' | 'preview'>('write')
  const [deleting, setDeleting] = useState(false)
  const [newCategory, setNewCategory] = useState(false)
  const area = useRef<HTMLTextAreaElement>(null)
  const categories = useMemo(() => [...new Set(state.articles.map((a) => a.category))].sort(), [state.articles])
  useTitle(saved ? `Edit · ${saved.title.en || 'Untitled article'}` : 'Article not found')

  const save = (status?: ArticleStatus) => {
    if (!draft) return
    const slug = slugify(draft.slug) || draft.id
    if (state.articles.some((a) => a.id !== draft.id && a.slug === slug)) {
      toast('Another article already uses this URL.', 'error')
      return
    }
    let nextStatus = status ?? draft.status
    if (status === 'published' && draft.published > new Date().toISOString().slice(0, 10)) nextStatus = 'scheduled'
    const next: Article = { ...draft, slug, status: nextStatus, updatedAt: nowIso() }
    commit((s) => ({ ...s, articles: s.articles.map((a) => (a.id === next.id ? next : a)) }), {
      area: 'journal',
      action: nextStatus === 'published' && status ? 'Published article' : nextStatus === 'scheduled' && status ? 'Scheduled article' : 'Saved article',
      target: next.title.en || 'Untitled article',
      link: `/zms/journal/${next.id}/`,
    })
    toast(status ? (nextStatus === 'scheduled' ? `Scheduled for ${draft.published}` : 'Article published') : 'Changes saved')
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

  const live = ARTICLE_IDS.includes(saved.slug) && saved.status === 'published'
  const body = draft.body[lang]
  const today = new Date().toISOString().slice(0, 10)
  const publishLabel = draft.published > today ? 'Schedule' : draft.status === 'published' ? (dirty ? 'Publish changes' : 'Published') : 'Publish'

  return (
    <div className="z-page">
      <PageHead
        back={{ to: '/zms/journal/', label: 'Journal' }}
        title={
          <span className="z-titleline">
            {draft.title[lang] || draft.title.en || 'Untitled article'}
            <StatusPill map={ARTICLE_STATUS} value={draft.status} />
            {dirty && <Badge tone="amber" dot={false}>Unsaved</Badge>}
          </span>
        }
        desc={`/blog/${draft.slug}/ · Last saved ${relativeTime(saved.updatedAt)}`}
        actions={
          <>
            {live && (
              <Btn variant="ghost" icon="external-link" href={siteUrl(`${lang === 'fr' ? 'fr/' : ''}blog/${saved.slug}/`)}>
                View live
              </Btn>
            )}
            <Btn icon="save" onClick={() => save()} disabled={!dirty}>
              Save
            </Btn>
            <Btn variant="primary" icon="check" onClick={() => save('published')} disabled={!dirty && draft.status === 'published'}>
              {publishLabel}
            </Btn>
          </>
        }
      />

      <div className="z-grid z-grid--editor">
        <Card className="z-writer">
          <div className="z-writer__top">
            <LangTabs value={lang} onChange={setLang} missing={{ fr: !draft.title.fr.trim() || !draft.body.fr.trim() }} />
            <span className="z-muted z-small">
              {wordCount(body)} words · {readingMinutes(body)} min read
            </span>
          </div>
          <input className="z-input z-input--title" value={draft.title[lang]} onChange={(e) => setLocal('title', e.target.value)} placeholder={lang === 'fr' ? 'Titre de l’article' : 'Article title'} aria-label="Title" />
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
              <textarea ref={area} className="z-mdedit__area" value={body} onChange={(e) => setLocal('body', e.target.value)} placeholder={lang === 'fr' ? 'Rédigez en Markdown…' : 'Write in Markdown…'} aria-label="Article body" spellCheck />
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
              <Input label="Publication date" type="date" value={draft.published} onChange={(e) => set('published', e.target.value)} hint={draft.published > today ? 'A future date schedules the article.' : undefined} />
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
                  <input id="ae-slug" className="z-input" value={draft.slug} onChange={(e) => set('slug', e.target.value)} disabled={ARTICLE_IDS.includes(saved.id)} />
                </span>
                {ARTICLE_IDS.includes(saved.id) && <p className="z-field__hint">Published articles keep their URL so links keep working.</p>}
              </div>
              {newCategory ? (
                <Input label="New category" value={draft.category} onChange={(e) => set('category', e.target.value)} autoFocus hint="Press Done when finished." />
              ) : (
                <Select label="Category" value={draft.category} onChange={(e) => set('category', e.target.value)} options={[...new Set([...categories, draft.category])].map((c) => [c, c])} />
              )}
              <Btn size="sm" variant="ghost" icon={newCategory ? 'check' : 'plus'} onClick={() => setNewCategory((v) => !v)}>
                {newCategory ? 'Done' : 'New category'}
              </Btn>
            </div>
          </Card>
          <Card title="Cover image">
            <ImageField label="Cover" value={draft.cover} onChange={(src) => set('cover', src)} />
          </Card>
          <Card title="Search preview">
            <div className="z-serp">
              <span className="z-serp__url">zawatu.com/{lang === 'fr' ? 'fr/' : ''}blog/{draft.slug}/</span>
              <span className="z-serp__title">{draft.title[lang] || 'Untitled article'} — Zawatu</span>
              <span className="z-serp__desc">{draft.summary[lang] || 'Add a summary to control what search engines show.'}</span>
            </div>
          </Card>
          <Card className="z-card--danger">
            <div className="z-dangerrow">
              <p className="z-muted z-small">Remove this article in both languages.</p>
              <Btn variant="danger" icon="trash-2" onClick={() => setDeleting(true)}>
                Delete
              </Btn>
            </div>
          </Card>
        </div>
      </div>

      <SaveBar dirty={dirty} onDiscard={discard} onSave={() => save()} />
      {deleting && (
        <ConfirmModal
          title="Delete this article?"
          text="It will be removed from this workspace in both languages. This cannot be undone."
          onConfirm={() => {
            commit((s) => ({ ...s, articles: s.articles.filter((a) => a.id !== draft.id) }), { area: 'journal', action: 'Deleted article', target: draft.title.en || 'Untitled article' })
            toast('Article deleted')
            navigate('/zms/journal/')
          }}
          onClose={() => setDeleting(false)}
        />
      )}
    </div>
  )
}
