import { useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { signOut, useSession } from '../auth'
import { useStore } from '../store'
import type { Lang, Settings as SettingsData } from '../types'
import { Badge, Btn, Card, ConfirmModal, Icon, Input, LangTabs, PageHead, SaveBar, Select, Tabs, TextArea, formatDay, mediaUrl, relativeTime, useDraft, useTitle, useToast } from '../ui'

type Tab = 'general' | 'contact' | 'seo' | 'account' | 'data'
const TABS: [Tab, string][] = [
  ['general', 'General'],
  ['contact', 'Contact & social'],
  ['seo', 'Search & sharing'],
  ['account', 'Account'],
  ['data', 'Data'],
]

export default function Settings() {
  useTitle('Settings')
  const { state, commit } = useStore()
  const toast = useToast()
  const [params, setParams] = useSearchParams()
  const tab = (TABS.find(([t]) => t === params.get('tab'))?.[0] ?? 'general') as Tab
  const { draft, setDraft, dirty, discard } = useDraft<SettingsData>(state.settings)
  const [lang, setLang] = useState<Lang>('en')
  if (!draft) return null

  const set = <K extends keyof SettingsData>(key: K, value: SettingsData[K]) => setDraft((d) => (d ? { ...d, [key]: value } : d))
  const setLocal = (key: 'tagline' | 'description', value: string) => setDraft((d) => (d ? { ...d, [key]: { ...d[key], [lang]: value } } : d))

  const save = () => {
    commit((s) => ({ ...s, settings: draft }), { area: 'settings', action: 'Updated', target: 'Site settings', link: '/zms/settings/' })
    toast('Settings saved')
  }

  return (
    <div className="z-page">
      <PageHead eyebrow="Site" title="Settings" desc="Site identity, contact details, search defaults, your account and workspace data." />
      <Tabs value={tab} onChange={(t) => setParams(t === 'general' ? {} : { tab: t }, { replace: true })} tabs={TABS} />

      {tab === 'general' && (
        <div className="z-grid z-grid--settings">
          <Card title="Site identity">
            <div className="z-form">
              <Input label="Site name" value={draft.siteName} onChange={(e) => set('siteName', e.target.value)} />
              <div className="z-field">
                <span className="z-field__label">Language of the fields below</span>
                <LangTabs value={lang} onChange={setLang} />
              </div>
              <Input label={`Tagline (${lang.toUpperCase()})`} hint="Shown in the footer." value={draft.tagline[lang]} onChange={(e) => setLocal('tagline', e.target.value)} />
              <Select
                label="Default language"
                value={draft.defaultLang}
                onChange={(e) => set('defaultLang', e.target.value as Lang)}
                options={[
                  ['en', 'English (zawatu.com/)'],
                  ['fr', 'Français (zawatu.com/fr/)'],
                ]}
              />
            </div>
          </Card>
          <Card title="Languages">
            <ul className="z-list">
              <li className="z-list__row">
                <span className="z-chip">EN</span>
                <span className="z-list__title">English · zawatu.com/</span>
                <Badge tone="green">Active</Badge>
              </li>
              <li className="z-list__row">
                <span className="z-chip">FR</span>
                <span className="z-list__title">Français · zawatu.com/fr/</span>
                <Badge tone="green">Active</Badge>
              </li>
            </ul>
          </Card>
        </div>
      )}

      {tab === 'contact' && (
        <div className="z-grid z-grid--settings">
          <Card title="Contact details" desc="Used on the Contact page, the footer and in structured data.">
            <div className="z-form">
              <div className="z-form__row">
                <Input label="General email" type="email" value={draft.email} onChange={(e) => set('email', e.target.value)} />
                <Input label="Technical email" type="email" value={draft.technicalEmail} onChange={(e) => set('technicalEmail', e.target.value)} />
              </div>
              <div className="z-form__row">
                <Input label="WhatsApp" value={draft.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} />
                <Input label="Calendly booking link" value={draft.calendly} onChange={(e) => set('calendly', e.target.value)} />
              </div>
              <TextArea label="Office address" rows={2} value={draft.address} onChange={(e) => set('address', e.target.value)} />
            </div>
          </Card>
          <Card title="Social profiles">
            <div className="z-form">
              <Input label="LinkedIn" value={draft.linkedin} onChange={(e) => set('linkedin', e.target.value)} />
              <Input label="Facebook" value={draft.facebook} onChange={(e) => set('facebook', e.target.value)} />
            </div>
          </Card>
        </div>
      )}

      {tab === 'seo' && (
        <div className="z-grid z-grid--settings">
          <Card title="Default description" desc="Used when a page has no description of its own." actions={<LangTabs value={lang} onChange={setLang} />}>
            <div className="z-form">
              <TextArea label={`Site description (${lang.toUpperCase()})`} counter={160} rows={3} value={draft.description[lang]} onChange={(e) => setLocal('description', e.target.value)} />
              <div className="z-serp">
                <span className="z-serp__url">zawatu.com/{lang === 'fr' ? 'fr/' : ''}</span>
                <span className="z-serp__title">{draft.siteName} — Systems architecture &amp; data platforms</span>
                <span className="z-serp__desc">{draft.description[lang]}</span>
              </div>
            </div>
          </Card>
          <Card title="Sharing image" desc="Shown when a link to the site is shared (1200 × 630).">
            <div className="z-ogcard">
              <img src={mediaUrl(lang === 'fr' ? 'og-image-fr.png' : 'og-image.png')} alt="" />
              <div>
                <span className="z-muted z-small">zawatu.com</span>
                <strong>{draft.siteName}</strong>
                <span className="z-small">{draft.description[lang]}</span>
              </div>
            </div>
          </Card>
        </div>
      )}

      {tab === 'account' && <AccountTab draft={draft} set={set} />}
      {tab === 'data' && <DataTab />}

      {tab !== 'data' && <SaveBar dirty={dirty} onDiscard={discard} onSave={save} />}
    </div>
  )
}

function AccountTab({ draft, set }: { draft: SettingsData; set: <K extends keyof SettingsData>(key: K, value: SettingsData[K]) => void }) {
  const session = useSession()
  const navigate = useNavigate()
  const initials = draft.account.name
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
  return (
    <div className="z-grid z-grid--settings">
      <Card title="Profile">
        <div className="z-profile">
          <span className="zms-avatar zms-avatar--lg" aria-hidden="true">
            {initials}
          </span>
          <div>
            <strong>{draft.account.name}</strong>
            <span className="z-muted z-small">{draft.account.role} · full access</span>
          </div>
        </div>
        <div className="z-form">
          <Input label="Full name" value={draft.account.name} onChange={(e) => set('account', { ...draft.account, name: e.target.value })} />
          <Input label="Sign-in email" value={draft.account.email} disabled hint="Changes with the backend's account management." />
        </div>
      </Card>
      <div className="z-stack">
        <Card title="Password" desc="Password changes need the backend.">
          <form className="z-form" onSubmit={(e) => e.preventDefault()}>
            <Input label="Current password" type="password" autoComplete="current-password" disabled />
            <div className="z-form__row">
              <Input label="New password" type="password" autoComplete="new-password" disabled />
              <Input label="Confirm new password" type="password" autoComplete="new-password" disabled />
            </div>
            <Btn icon="lock" disabled>
              Update password
            </Btn>
          </form>
        </Card>
        <Card title="This session">
          {session && (
            <dl className="z-meta">
              <div>
                <dt>Signed in</dt>
                <dd>{relativeTime(session.signedInAt)}</dd>
              </div>
              <div>
                <dt>Expires</dt>
                <dd>{formatDay(session.expiresAt)}</dd>
              </div>
              <div>
                <dt>Remembered</dt>
                <dd>{session.remember ? 'Yes, 14 days' : 'Until the browser closes'}</dd>
              </div>
            </dl>
          )}
          <Btn
            icon="log-out"
            onClick={() => {
              signOut()
              navigate('/zms/login/', { replace: true })
            }}
          >
            Sign out
          </Btn>
        </Card>
      </div>
    </div>
  )
}

function DataTab() {
  const { state, exportState, importState, reset } = useStore()
  const toast = useToast()
  const file = useRef<HTMLInputElement>(null)
  const [resetting, setResetting] = useState(false)
  const bytes = new Blob([exportState()]).size

  const download = () => {
    const blob = new Blob([exportState()], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `zms-export-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(a.href)
    toast('Export downloaded')
  }

  return (
    <div className="z-grid z-grid--settings">
      <Card title="Workspace data" desc="Everything you edit is stored in this browser until the backend is connected.">
        <dl className="z-meta">
          <div>
            <dt>Pages</dt>
            <dd>{state.pages.length}</dd>
          </div>
          <div>
            <dt>Articles</dt>
            <dd>{state.articles.length}</dd>
          </div>
          <div>
            <dt>ZAF sections</dt>
            <dd>{state.books.reduce((n, b) => n + b.sections.length, 0)}</dd>
          </div>
          <div>
            <dt>Storage used</dt>
            <dd>{(bytes / 1024).toFixed(0)} KB</dd>
          </div>
        </dl>
        <div className="z-btnrow">
          <Btn icon="download" onClick={download}>
            Export JSON
          </Btn>
          <Btn icon="upload" onClick={() => file.current?.click()}>
            Import JSON
          </Btn>
          <input
            ref={file}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={async (e) => {
              const f = e.target.files?.[0]
              e.target.value = ''
              if (!f) return
              try {
                importState(await f.text())
                toast('Data imported')
              } catch (err) {
                toast(err instanceof Error ? err.message : 'Import failed', 'error')
              }
            }}
          />
        </div>
        <p className="z-muted z-small">The export is the same structure the backend will receive, so nothing written here is lost.</p>
      </Card>
      <Card title="Reset workspace" className="z-card--danger">
        <div className="z-dangerrow">
          <p className="z-muted z-small">Restores every page, article and setting from the live site content and clears your edits and activity.</p>
          <Btn variant="danger" icon="rotate-ccw" onClick={() => setResetting(true)}>
            Reset
          </Btn>
        </div>
      </Card>
      {resetting && (
        <ConfirmModal
          title="Reset the workspace?"
          text="All edits made in this browser are replaced by the live site content. Export first if you want to keep them."
          confirm="Reset workspace"
          onConfirm={() => {
            reset()
            toast('Workspace reset to the live content')
          }}
          onClose={() => setResetting(false)}
        />
      )}
      <Card title="About this preview">
        <p className="z-muted z-small">
          <Icon name="info" size={14} /> ZMS is a design of the future admin. Sign-in is checked in the browser and protects nothing yet; edits never reach zawatu.com. The backend will add real accounts, storage and publishing.
        </p>
      </Card>
    </div>
  )
}
