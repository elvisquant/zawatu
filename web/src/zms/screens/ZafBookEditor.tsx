import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { useStore } from '../store'
import type { Lang, Status, ZBook } from '../types'
import { Btn, Card, EmptyState, Input, LangTabs, PageHead, Select, TextArea, ZAF_STATUS, siteUrl, useTitle, useToast } from '../ui'
import { ZAF_STATUSES } from './Zaf'

export default function ZafBookEditorRoute() {
  const { slug } = useParams()
  return <ZafBookEditor key={slug} slug={slug} />
}

function ZafBookEditor({ slug }: { slug?: string }) {
  const { state, commit } = useStore()
  const toast = useToast()
  const navigate = useNavigate()
  const book = state.books.find((b) => b.slug === slug)
  const [form, setForm] = useState<ZBook | undefined>(book)
  const [lang, setLang] = useState<Lang>('en')
  useTitle(book ? `Edit · Book ${book.roman}` : 'Book not found')

  if (!book || !form) {
    return (
      <div className="z-page">
        <EmptyState icon="book" title="This book does not exist" action={<Btn to="/zms/zaf/">Back to the library</Btn>} />
      </div>
    )
  }

  const back = `/zms/zaf/?book=${book.slug}`
  const save = () => {
    commit((s) => ({ ...s, books: s.books.map((b) => (b.slug === book.slug ? form : b)) }), { area: 'zaf', action: 'Updated book', target: `Book ${book.roman} · ${form.title.en}`, link: back })
    toast(`Saved Book ${book.roman}`)
    navigate(back)
  }

  return (
    <div className="z-page z-page--form">
      <PageHead
        back={{ to: back, label: 'ZAF library' }}
        eyebrow="ZAF library"
        title={`Book ${book.roman}`}
        actions={
          <>
            <Btn variant="ghost" icon="external-link" href={siteUrl(`zaf/books/${book.slug}/`)}>
              View
            </Btn>
            <Btn to={back}>Cancel</Btn>
            <Btn variant="primary" icon="check" onClick={save}>
              Save book
            </Btn>
          </>
        }
      />
      <Card>
        <div className="z-form">
          <LangTabs value={lang} onChange={setLang} />
          <Input label={`Title (${lang.toUpperCase()})`} value={form.title[lang]} onChange={(e) => setForm({ ...form, title: { ...form.title, [lang]: e.target.value } })} />
          <TextArea label={`Summary (${lang.toUpperCase()})`} rows={4} value={form.summary[lang]} onChange={(e) => setForm({ ...form, summary: { ...form.summary, [lang]: e.target.value } })} />
          <Select label="Book status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Status })} options={ZAF_STATUSES.map((s) => [s, ZAF_STATUS[s][0]])} />
          <p className="z-muted z-small">
            {book.sections.length} sections · {book.sections.filter((s) => s.status !== 'planned').length} drafted
          </p>
        </div>
      </Card>
    </div>
  )
}
