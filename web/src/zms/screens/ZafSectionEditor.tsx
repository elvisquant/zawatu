import { useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router'
import { drafted } from 'virtual:content-index'
import { nowIso, useStore } from '../store'
import type { Lang, Status, ZSection } from '../types'
import { Btn, Card, ConfirmButton, EmptyState, Input, LangTabs, PageHead, Select, ZAF_STATUS, siteUrl, slugify, useTitle, useToast } from '../ui'
import { ZAF_STATUSES, pad2 } from './Zaf'

export default function ZafSectionEditorRoute() {
  const { id } = useParams()
  return <ZafSectionEditor key={id} id={id === 'new' ? undefined : id} />
}

function ZafSectionEditor({ id }: { id?: string }) {
  const { state, commit } = useStore()
  const toast = useToast()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const isNew = !id
  const owner = isNew ? state.books.find((b) => b.slug === params.get('book')) ?? state.books[0]! : state.books.find((b) => b.sections.some((s) => s.id === id))
  const section = owner?.sections.find((s) => s.id === id)
  const [bookSlug, setBookSlug] = useState(owner?.slug ?? state.books[0]!.slug)
  const book = state.books.find((b) => b.slug === bookSlug)!
  const nextNumber = Math.max(0, ...book.sections.map((s) => s.number)) + 1
  const [lang, setLang] = useState<Lang>('en')
  const [form, setForm] = useState<ZSection | undefined>(section ?? { id: '', number: nextNumber, slug: '', title: { en: '', fr: '' }, status: 'planned', version: '0.0.0', updatedAt: nowIso() })
  const [submitted, setSubmitted] = useState(false)
  useTitle(isNew ? 'New ZAF section' : section ? `Edit · ${section.id}` : 'Section not found')

  if (!form || (!isNew && !section)) {
    return (
      <div className="z-page">
        <EmptyState icon="book" title="This section does not exist" action={<Btn to="/zms/zaf/">Back to the library</Btn>} />
      </div>
    )
  }

  const sectionId = isNew ? form.id || `ZAF-${book.roman}-${pad2(form.number)}` : form.id
  const builtIn = !isNew && !!drafted[form.id]
  const idTaken = isNew && state.books.some((b) => b.sections.some((s) => s.id === sectionId))
  const error = !form.title.en.trim() ? 'The English title is required.' : idTaken ? `${sectionId} already exists. Change the number.` : ''
  const back = `/zms/zaf/?book=${book.slug}`

  const save = () => {
    setSubmitted(true)
    if (error) {
      setLang('en')
      return
    }
    const next: ZSection = { ...form, id: sectionId, slug: form.slug || slugify(form.title.en), updatedAt: nowIso() }
    commit(
      (s) => ({
        ...s,
        books: s.books.map((b) => (b.slug !== book.slug ? b : { ...b, sections: (isNew ? [...b.sections, next] : b.sections.map((x) => (x.id === section!.id ? next : x))).sort((x, y) => x.number - y.number) })),
      }),
      { area: 'zaf', action: isNew ? 'Added section' : 'Updated section', target: `${next.id} · ${next.title.en}`, link: `/zms/zaf/sections/${next.id}/` },
    )
    toast(isNew ? `Added ${next.id}` : `Saved ${next.id}`)
    navigate(back)
  }

  return (
    <div className="z-page z-page--form">
      <PageHead
        back={{ to: back, label: 'ZAF library' }}
        eyebrow={`Book ${book.roman} · ${book.title.en}`}
        title={isNew ? 'New section' : form.id}
        actions={
          <>
            {builtIn && (
              <Btn variant="ghost" icon="external-link" href={siteUrl(`zaf/books/${book.slug}/${form.slug}/`)}>
                Read on site
              </Btn>
            )}
            <Btn to={back}>Cancel</Btn>
            <Btn variant="primary" icon="check" onClick={save}>
              {isNew ? 'Add section' : 'Save section'}
            </Btn>
          </>
        }
      />

      <Card>
        <div className="z-form">
          <LangTabs value={lang} onChange={setLang} missing={{ fr: !form.title.fr.trim() }} />
          <Input label={`Title (${lang.toUpperCase()})`} value={form.title[lang]} onChange={(e) => setForm({ ...form, title: { ...form.title, [lang]: e.target.value } })} error={submitted && error ? error : ''} />
          <div className="z-form__row">
            {isNew ? (
              <Select label="Book" value={bookSlug} onChange={(e) => setBookSlug(e.target.value)} options={state.books.map((b) => [b.slug, `Book ${b.roman} · ${b.title.en}`])} />
            ) : (
              <Input label="Section ID" value={form.id} disabled className="z-input z-mono" />
            )}
            <Input label="Number" type="number" min={1} value={form.number} onChange={(e) => setForm({ ...form, number: Number(e.target.value) || 1 })} hint={isNew ? `ID: ${sectionId}` : undefined} />
          </div>
          <div className="z-form__row">
            <Select label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Status })} options={ZAF_STATUSES.map((s) => [s, ZAF_STATUS[s][0]])} />
            <Input label="Version" value={form.version} onChange={(e) => setForm({ ...form, version: e.target.value })} className="z-input z-mono" />
          </div>
          <Input
            label="URL slug"
            value={form.slug}
            onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })}
            placeholder={slugify(form.title.en) || 'from-the-title'}
            disabled={builtIn}
            hint={`zawatu.com/zaf/books/${book.slug}/${form.slug || slugify(form.title.en) || '…'}/`}
          />
          <div className="z-note">
            <strong>Status rules</strong>
            <p>Planned is an outline only. A working draft is open to change. Accepted needs a recorded decision with evidence, as described in the editorial governance.</p>
          </div>
          {builtIn && <p className="z-muted z-small">This section has a published working draft. Its full text is edited in the repository until the backend is connected.</p>}
        </div>
      </Card>

      {!isNew && !builtIn && (
        <Card className="z-card--danger">
          <div className="z-dangerrow">
            <p className="z-muted z-small">Remove this section from Book {book.roman}.</p>
            <ConfirmButton
              title={`Delete ${form.id}?`}
              text={`The section is removed from Book ${book.roman}.`}
              onConfirm={() => {
                commit((s) => ({ ...s, books: s.books.map((b) => (b.slug === book.slug ? { ...b, sections: b.sections.filter((x) => x.id !== section!.id) } : b)) }), { area: 'zaf', action: 'Deleted section', target: form.id })
                toast(`Deleted ${form.id}`)
                navigate(back)
              }}
            />
          </div>
        </Card>
      )}
    </div>
  )
}
