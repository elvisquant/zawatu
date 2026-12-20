import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { useSession } from '../auth'
import { COUNTRIES } from '../sample'
import { uid } from '../seed'
import { nowIso, useStore } from '../store'
import type { Comment, CommentStatus } from '../types'
import { Badge, Btn, ConfirmButton, EmptyState, Icon, PageHead, SearchInput, StatusPill, Tabs, cx, relativeTime, useTitle, useToast, type Tone } from '../ui'

const STATUS: Record<CommentStatus, [string, Tone]> = { pending: ['Pending', 'amber'], approved: ['Approved', 'green'], hidden: ['Hidden', 'grey'] }

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

export default function Comments() {
  useTitle('Comments')
  const { state } = useStore()
  const [params, setParams] = useSearchParams()
  const [tab, setTab] = useState<'all' | CommentStatus>('all')
  const [query, setQuery] = useState('')
  const article = params.get('article') ?? 'all'
  const focus = params.get('comment')

  useEffect(() => {
    if (focus) document.getElementById(`comment-${focus}`)?.scrollIntoView({ block: 'center' })
  }, [focus])

  const counts = { all: state.comments.length, pending: 0, approved: 0, hidden: 0 }
  for (const c of state.comments) counts[c.status]++
  const title = (id: string) => state.articles.find((a) => a.id === id)?.title.en ?? 'Deleted article'

  const rows = [...state.comments]
    // Newest first. The order never depends on status, so a card stays in place after a reply or approval.
    .sort((a, b) => b.at.localeCompare(a.at))
    .filter((c) => {
      if (tab !== 'all' && c.status !== tab) return false
      if (article !== 'all' && c.articleId !== article) return false
      const q = query.trim().toLowerCase()
      return !q || c.name.toLowerCase().includes(q) || c.email.includes(q) || c.text.toLowerCase().includes(q)
    })

  return (
    <div className="z-page">
      <PageHead
        title={
          <span className="z-titleline">
            Comments
            <Badge tone="blue" dot={false}>
              Sample data
            </Badge>
          </span>
        }
        desc="What readers write under journal articles. Reply, approve or hide each comment. Real comments arrive with the backend."
      />

      <div className="z-filterbar">
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            ['all', 'All', counts.all],
            ['pending', 'Pending', counts.pending],
            ['approved', 'Approved', counts.approved],
            ['hidden', 'Hidden', counts.hidden],
          ]}
        />
        <div className="z-filterbar__right">
          <SearchInput value={query} onChange={setQuery} placeholder="Search comments" />
          <span className="z-select z-select--inline z-select--wide">
            <select className="z-input" value={article} onChange={(e) => setParams(e.target.value === 'all' ? {} : { article: e.target.value }, { replace: true })} aria-label="Filter by article">
              <option value="all">All articles</option>
              {state.articles.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.title.en || 'Untitled article'}
                </option>
              ))}
            </select>
            <Icon name="chevron-down" size={15} />
          </span>
        </div>
      </div>

      {rows.length === 0 ? (
        <EmptyState icon="message-circle" title="No comments here" text="Nothing matches this filter." />
      ) : (
        <ul className="z-comments">
          {rows.map((c) => (
            <CommentCard key={c.id} comment={c} articleTitle={title(c.articleId)} focused={focus === c.id} />
          ))}
        </ul>
      )}
    </div>
  )
}

function CommentCard({ comment: c, articleTitle, focused }: { comment: Comment; articleTitle: string; focused: boolean }) {
  const { state, commit } = useStore()
  const session = useSession()
  const toast = useToast()
  const [replying, setReplying] = useState(false)
  const [reply, setReply] = useState('')
  const author = session?.name ?? state.settings.account.name

  const update = (fn: (x: Comment) => Comment, action?: string) =>
    commit((s) => ({ ...s, comments: s.comments.map((x) => (x.id === c.id ? fn(x) : x)) }), action ? { area: 'comments', action, target: `${c.name} on “${articleTitle}”`, link: `/zms/comments/?comment=${c.id}` } : undefined)

  const send = () => {
    const text = reply.trim()
    if (!text) return
    update((x) => ({ ...x, status: 'approved', replies: [...x.replies, { id: uid('r'), author, text, at: nowIso() }] }), 'Replied to')
    setReply('')
    setReplying(false)
    toast('Reply posted')
  }

  return (
    <li id={`comment-${c.id}`} className={cx('z-comment', c.status === 'pending' && 'is-pending', c.status === 'hidden' && 'is-hidden', focused && 'is-focused')}>
      <div className="z-comment__head">
        <span className="z-comment__avatar" aria-hidden="true">
          {initialsOf(c.name)}
        </span>
        <div className="z-comment__who">
          <strong>{c.name}</strong>
          <span>
            <a href={`mailto:${c.email}`}>{c.email}</a>
            <span className="z-country" title={COUNTRIES[c.country]}>
              {c.country}
            </span>
            {COUNTRIES[c.country]}
          </span>
        </div>
        <div className="z-comment__side">
          <StatusPill map={STATUS} value={c.status} />
          <time className="z-muted z-small" dateTime={c.at}>
            {relativeTime(c.at)}
          </time>
        </div>
      </div>

      <Link to={`/zms/journal/${c.articleId}/`} className="z-comment__article">
        <Icon name="file-text" size={13} />
        {articleTitle}
      </Link>
      <p className="z-comment__text">{c.text}</p>

      {c.replies.length > 0 && (
        <ul className="z-replies">
          {c.replies.map((r) => (
            <li key={r.id} className="z-reply">
              <span className="z-comment__avatar z-comment__avatar--owner" aria-hidden="true">
                {initialsOf(r.author)}
              </span>
              <div>
                <span className="z-reply__who">
                  <strong>{r.author}</strong>
                  <Badge tone="dark" dot={false}>
                    Zawatu
                  </Badge>
                  <span className="z-muted z-small">{relativeTime(r.at)}</span>
                </span>
                <p>{r.text}</p>
              </div>
            </li>
          ))}
        </ul>
      )}

      {replying && (
        <div className="z-replybox">
          <textarea className="z-input z-textarea" rows={3} value={reply} onChange={(e) => setReply(e.target.value)} placeholder={`Reply to ${c.name.split(' ')[0]}…`} aria-label="Your reply" autoFocus />
          <div className="z-replybox__actions">
            <Btn variant="ghost" size="sm" onClick={() => setReplying(false)}>
              Cancel
            </Btn>
            <Btn variant="primary" size="sm" icon="send" onClick={send} disabled={!reply.trim()}>
              Post reply
            </Btn>
          </div>
        </div>
      )}

      <div className="z-comment__actions">
        <span className="z-comment__likes" title="Likes on this comment">
          <Icon name="heart" size={14} />
          {c.likes}
        </span>
        {!replying && (
          <Btn size="sm" icon="corner-up-left" onClick={() => setReplying(true)}>
            Reply
          </Btn>
        )}
        {c.status !== 'approved' && (
          <Btn
            size="sm"
            icon="check"
            onClick={() => {
              update((x) => ({ ...x, status: 'approved' }), 'Approved comment from')
              toast('Comment approved')
            }}
          >
            Approve
          </Btn>
        )}
        {c.status !== 'hidden' && (
          <Btn
            size="sm"
            variant="ghost"
            icon="eye-off"
            onClick={() => {
              update((x) => ({ ...x, status: 'hidden' }), 'Hid comment from')
              toast('Comment hidden')
            }}
          >
            Hide
          </Btn>
        )}
        <span className="z-ml-auto">
          <ConfirmButton
            size="sm"
            title="Delete this comment?"
            text={`${c.name}'s comment${c.replies.length ? ' and your reply' : ''} will be removed.`}
            onConfirm={() => {
              commit((s) => ({ ...s, comments: s.comments.filter((x) => x.id !== c.id) }), { area: 'comments', action: 'Deleted comment from', target: c.name })
              toast('Comment deleted')
            }}
          />
        </span>
      </div>
    </li>
  )
}
