import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { useStore } from '../store'
import type { Release } from '../types'
import { Btn, Card, ConfirmButton, EmptyState, Input, PageHead, TextArea, useTitle, useToast } from '../ui'

export default function ZafReleaseEditorRoute() {
  const { id } = useParams()
  return <ZafReleaseEditor key={id} id={id === 'new' ? undefined : id} />
}

function bump(version: string | undefined): string {
  const m = /^(\d+)\.(\d+)\.(\d+)$/.exec(version ?? '')
  return m ? `${m[1]}.${Number(m[2]) + 1}.0` : '0.1.0'
}

function ZafReleaseEditor({ id }: { id?: string }) {
  const { state, commit } = useStore()
  const toast = useToast()
  const navigate = useNavigate()
  const isNew = !id
  const release = state.releases.find((r) => r.id === id)
  const latest = [...state.releases].filter((r) => /^\d/.test(r.version)).sort((a, b) => b.version.localeCompare(a.version, undefined, { numeric: true }))[0]
  const [form, setForm] = useState<Release | undefined>(isNew ? { id: `rel-${Date.now().toString(36)}`, version: bump(latest?.version), date: new Date().toISOString().slice(0, 10), text: { en: '', fr: '' } } : release)
  const [submitted, setSubmitted] = useState(false)
  useTitle(isNew ? 'New release' : release ? `Edit · ${release.version}` : 'Release not found')
  const back = '/zms/zaf/?tab=releases'

  if (!form) {
    return (
      <div className="z-page">
        <EmptyState icon="tag" title="This release does not exist" action={<Btn to={back}>Back to releases</Btn>} />
      </div>
    )
  }

  const errors = { version: !form.version.trim() ? 'Enter a version.' : '', text: !form.text.en.trim() ? 'Describe the release in English.' : '' }
  const save = () => {
    setSubmitted(true)
    if (errors.version || errors.text) return
    commit((s) => ({ ...s, releases: isNew ? [form, ...s.releases] : s.releases.map((r) => (r.id === form.id ? form : r)) }), {
      area: 'zaf',
      action: isNew ? 'Published release' : 'Edited release',
      target: `ZAF ${form.version}`,
      link: back,
    })
    toast(isNew ? `Release ${form.version} added` : 'Release updated')
    navigate(back)
  }

  return (
    <div className="z-page z-page--form">
      <PageHead
        back={{ to: back, label: 'Releases' }}
        eyebrow="ZAF library"
        title={isNew ? 'New release' : `Release ${release!.version}`}
        actions={
          <>
            <Btn to={back}>Cancel</Btn>
            <Btn variant="primary" icon="check" onClick={save}>
              {isNew ? 'Add release' : 'Save release'}
            </Btn>
          </>
        }
      />
      <Card>
        <div className="z-form">
          <div className="z-form__row">
            <Input label="Version" value={form.version} onChange={(e) => setForm({ ...form, version: e.target.value })} className="z-input z-mono" error={submitted ? errors.version : ''} />
            <Input label="Date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </div>
          <TextArea label="Notes (English)" rows={5} value={form.text.en} onChange={(e) => setForm({ ...form, text: { ...form.text, en: e.target.value } })} hint={submitted && errors.text ? errors.text : 'What changed, and what is not claimed.'} />
          <TextArea label="Notes (French)" rows={5} value={form.text.fr} onChange={(e) => setForm({ ...form, text: { ...form.text, fr: e.target.value } })} />
        </div>
      </Card>
      {!isNew && (
        <Card className="z-card--danger">
          <div className="z-dangerrow">
            <p className="z-muted z-small">Remove this release from the public release history.</p>
            <ConfirmButton
              title={`Delete release ${form.version}?`}
              text="It is removed from the public release history."
              onConfirm={() => {
                commit((s) => ({ ...s, releases: s.releases.filter((x) => x.id !== form.id) }), { area: 'zaf', action: 'Deleted release', target: form.version })
                toast('Release deleted')
                navigate(back)
              }}
            />
          </div>
        </Card>
      )}
    </div>
  )
}
