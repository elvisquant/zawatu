import {
  useCallback,
  useEffect,
  useId,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react'
import { Link } from 'react-router'
import { cx } from '../components/ui'
import { useAlert } from './alert'
import { ZIcon as FeatherIcon } from './icons'
import { asset } from '../lib/assets'
import type { ArticleStatus, Lang, PageStatus, Status } from './types'

export { FeatherIcon as Icon, cx }

type FeatherName = string

/** Sets the browser tab title for a ZMS screen. */
export function useTitle(title: string) {
  useEffect(() => {
    document.title = `${title} · ZMS — Zawatu`
  }, [title])
}

/* ---------- Formatting ---------- */

const DAY = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
const TIME = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' })

export function formatDay(iso: string): string {
  const d = new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso)
  return Number.isNaN(d.getTime()) ? iso : DAY.format(d)
}

export function relativeTime(iso: string): string {
  const d = new Date(iso)
  const diff = (Date.now() - d.getTime()) / 1000
  if (Number.isNaN(diff)) return iso
  if (diff < 45) return 'just now'
  if (diff < 3600) return `${Math.round(diff / 60)} min ago`
  if (diff < 86400) return `${Math.round(diff / 3600)} h ago · ${TIME.format(d)}`
  if (diff < 86400 * 7) return `${Math.round(diff / 86400)} d ago`
  return DAY.format(d)
}

export const slugify = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)

export const formatBytes = (n: number) => (n <= 0 ? '—' : n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1048576).toFixed(1)} MB`)

/** Site media paths are relative to the site root; uploads are data: or blob: URLs. */
export const mediaUrl = (src: string) => (/^(data:|blob:|https?:)/.test(src) ? src : asset(src))

/** Public URL of a site path, for "View on site" links. */
export const siteUrl = (path: string) => asset(path)

/* ---------- Buttons ---------- */

type BtnVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'accent'

interface BtnProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: BtnVariant
  size?: 'sm' | 'md'
  icon?: FeatherName
  iconEnd?: FeatherName
  to?: string
  href?: string
}

export function Btn({ variant = 'secondary', size = 'md', icon, iconEnd, to, href, className, children, type = 'button', ...rest }: BtnProps) {
  const classes = cx('z-btn', `z-btn--${variant}`, size === 'sm' && 'z-btn--sm', !children && 'z-btn--icon', className)
  const inner = (
    <>
      {icon && <FeatherIcon name={icon} size={size === 'sm' ? 14 : 16} />}
      {children && <span>{children}</span>}
      {iconEnd && <FeatherIcon name={iconEnd} size={size === 'sm' ? 14 : 16} />}
    </>
  )
  if (to)
    return (
      <Link to={to} className={classes} aria-label={rest['aria-label']} title={rest.title}>
        {inner}
      </Link>
    )
  if (href)
    return (
      <a href={href} className={classes} target="_blank" rel="noopener noreferrer" aria-label={rest['aria-label']} title={rest.title}>
        {inner}
      </a>
    )
  return (
    <button type={type} className={classes} {...rest}>
      {inner}
    </button>
  )
}

export function IconBtn({ icon, label, onClick, disabled, tone, size = 16 }: { icon: FeatherName; label: string; onClick?: () => void; disabled?: boolean; tone?: 'danger'; size?: number }) {
  return (
    <button type="button" className={cx('z-iconbtn', tone === 'danger' && 'z-iconbtn--danger')} onClick={onClick} disabled={disabled} aria-label={label} title={label}>
      <FeatherIcon name={icon} size={size} />
    </button>
  )
}

/* ---------- Badges ---------- */

export type Tone = 'green' | 'grey' | 'amber' | 'blue' | 'red' | 'dark'

export function Badge({ tone = 'grey', children, dot = true }: { tone?: Tone; children: ReactNode; dot?: boolean }) {
  return (
    <span className={cx('z-badge', `z-badge--${tone}`)}>
      {dot && <i aria-hidden="true" />}
      {children}
    </span>
  )
}

export const PAGE_STATUS: Record<PageStatus, [string, Tone]> = { published: ['Published', 'green'], draft: ['Draft', 'amber'], hidden: ['Hidden', 'grey'] }
export const ARTICLE_STATUS: Record<ArticleStatus, [string, Tone]> = { published: ['Published', 'green'], draft: ['Draft', 'amber'], scheduled: ['Scheduled', 'blue'] }
export const ZAF_STATUS: Record<Status, [string, Tone]> = {
  draft: ['Working draft', 'green'],
  planned: ['Planned', 'grey'],
  review: ['In review', 'blue'],
  accepted: ['Accepted', 'dark'],
  deprecated: ['Deprecated', 'amber'],
  withdrawn: ['Withdrawn', 'red'],
}

export function StatusPill({ map, value }: { map: Record<string, [string, Tone]>; value: string }) {
  const [label, tone] = map[value] ?? [value, 'grey']
  return <Badge tone={tone}>{label}</Badge>
}

/* ---------- Layout pieces ---------- */

export function PageHead({ eyebrow, title, desc, actions, back }: { eyebrow?: ReactNode; title: ReactNode; desc?: ReactNode; actions?: ReactNode; back?: { to: string; label: string } }) {
  return (
    <header className="z-head">
      <div className="z-head__copy">
        {back && (
          <Link to={back.to} className="z-head__back">
            <FeatherIcon name="chevron-left" size={15} />
            {back.label}
          </Link>
        )}
        {eyebrow && <p className="z-eyebrow">{eyebrow}</p>}
        <h1 className="z-head__title">{title}</h1>
        {desc && <p className="z-head__desc">{desc}</p>}
      </div>
      {actions && <div className="z-head__actions">{actions}</div>}
    </header>
  )
}

export function Card({ title, desc, actions, children, className, pad = true, id }: { title?: ReactNode; desc?: ReactNode; actions?: ReactNode; children?: ReactNode; className?: string; pad?: boolean; id?: string }) {
  return (
    <section className={cx('z-card', className)} id={id}>
      {(title || actions) && (
        <header className="z-card__head">
          <div>
            {title && <h2 className="z-card__title">{title}</h2>}
            {desc && <p className="z-card__desc">{desc}</p>}
          </div>
          {actions && <div className="z-card__actions">{actions}</div>}
        </header>
      )}
      {children && <div className={cx(pad && 'z-card__body')}>{children}</div>}
    </section>
  )
}

export function EmptyState({ icon, title, text, action }: { icon: FeatherName; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="z-empty">
      <span className="z-empty__icon" aria-hidden="true">
        <FeatherIcon name={icon} size={22} />
      </span>
      <p className="z-empty__title">{title}</p>
      {text && <p className="z-empty__text">{text}</p>}
      {action}
    </div>
  )
}

/* ---------- Form controls ---------- */

export function Field({ label, hint, children, counter, error, htmlFor }: { label: ReactNode; hint?: ReactNode; children: ReactNode; counter?: [number, number]; error?: string; htmlFor?: string }) {
  return (
    <div className={cx('z-field', error && 'has-error')}>
      <div className="z-field__top">
        <label className="z-field__label" htmlFor={htmlFor}>
          {label}
        </label>
        {counter && <span className={cx('z-field__count', counter[0] > counter[1] && 'is-over')}>{`${counter[0]}/${counter[1]}`}</span>}
      </div>
      {children}
      {error ? <p className="z-field__error">{error}</p> : hint && <p className="z-field__hint">{hint}</p>}
    </div>
  )
}

export function Input({ label, hint, counter, error, ...rest }: InputHTMLAttributes<HTMLInputElement> & { label: ReactNode; hint?: ReactNode; counter?: number; error?: string }) {
  const id = useId()
  const length = String(rest.value ?? '').length
  return (
    <Field label={label} hint={hint} error={error} htmlFor={id} counter={counter ? [length, counter] : undefined}>
      <input id={id} className="z-input" {...rest} />
    </Field>
  )
}

export function TextArea({ label, hint, counter, rows = 3, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: ReactNode; hint?: ReactNode; counter?: number }) {
  const id = useId()
  const length = String(rest.value ?? '').length
  return (
    <Field label={label} hint={hint} htmlFor={id} counter={counter ? [length, counter] : undefined}>
      <textarea id={id} className="z-input z-textarea" rows={rows} {...rest} />
    </Field>
  )
}

export function Select({ label, hint, options, ...rest }: SelectHTMLAttributes<HTMLSelectElement> & { label: ReactNode; hint?: ReactNode; options: [string, string][] }) {
  const id = useId()
  return (
    <Field label={label} hint={hint} htmlFor={id}>
      <span className="z-select">
        <select id={id} className="z-input" {...rest}>
          {options.map(([value, text]) => (
            <option key={value} value={value}>
              {text}
            </option>
          ))}
        </select>
        <FeatherIcon name="chevron-down" size={15} />
      </span>
    </Field>
  )
}

export function Toggle({ checked, onChange, label, desc }: { checked: boolean; onChange: (v: boolean) => void; label?: ReactNode; desc?: ReactNode }) {
  const id = useId()
  return (
    <div className="z-toggle">
      <button type="button" role="switch" aria-checked={checked} aria-labelledby={label ? id : undefined} aria-label={label ? undefined : 'Toggle'} className={cx('z-switch', checked && 'is-on')} onClick={() => onChange(!checked)}>
        <i aria-hidden="true" />
      </button>
      {label && (
        <span className="z-toggle__text">
          <span id={id} className="z-toggle__label">
            {label}
          </span>
          {desc && <span className="z-toggle__desc">{desc}</span>}
        </span>
      )}
    </div>
  )
}

export function Segmented<T extends string>({ value, onChange, options, label }: { value: T; onChange: (v: T) => void; options: [T, ReactNode][]; label: string }) {
  return (
    <div className="z-seg" role="radiogroup" aria-label={label}>
      {options.map(([v, text]) => (
        <button key={v} type="button" role="radio" aria-checked={value === v} className={cx('z-seg__item', value === v && 'is-active')} onClick={() => onChange(v)}>
          {text}
        </button>
      ))}
    </div>
  )
}

export function LangTabs({ value, onChange, missing }: { value: Lang; onChange: (l: Lang) => void; missing?: Partial<Record<Lang, boolean>> }) {
  return (
    <Segmented
      label="Content language"
      value={value}
      onChange={onChange}
      options={[
        ['en', <span key="en" className="z-lang">EN<small>English</small>{missing?.en && <i title="Missing content" />}</span>],
        ['fr', <span key="fr" className="z-lang">FR<small>Français</small>{missing?.fr && <i title="Missing content" />}</span>],
      ]}
    />
  )
}

export function Tabs<T extends string>({ value, onChange, tabs }: { value: T; onChange: (v: T) => void; tabs: [T, string, number?][] }) {
  return (
    <div className="z-tabs" role="tablist">
      {tabs.map(([v, text, count]) => (
        <button key={v} type="button" role="tab" aria-selected={value === v} className={cx('z-tabs__tab', value === v && 'is-active')} onClick={() => onChange(v)}>
          {text}
          {count != null && <span className="z-tabs__count">{count}</span>}
        </button>
      ))}
    </div>
  )
}

export function SearchInput({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <label className="z-search">
      <FeatherIcon name="search" size={15} />
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} />
    </label>
  )
}

/* ---------- Confirmation ---------- */

/** A destructive action: asks in a confirmation dialog, then runs. */
export function ConfirmButton({
  label = 'Delete',
  title = 'Delete this item?',
  text = 'This cannot be undone.',
  confirm = 'Yes, delete',
  onConfirm,
  size = 'md',
  icon = 'trash-2',
}: {
  label?: string
  title?: string
  text?: string
  confirm?: string
  onConfirm: () => void
  size?: 'sm' | 'md'
  icon?: string
}) {
  const alert = useAlert()
  return (
    <Btn
      variant="danger"
      size={size}
      icon={icon}
      onClick={async () => {
        if (await alert.confirm({ title, text, confirmText: confirm, danger: true })) onConfirm()
      }}
    >
      {label}
    </Btn>
  )
}

/** Sticky bar shown while an editor has unsaved changes. */
export function SaveBar({ dirty, onDiscard, onSave, saveLabel = 'Save changes' }: { dirty: boolean; onDiscard: () => void; onSave: () => void; saveLabel?: string }) {
  const alert = useAlert()
  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])
  if (!dirty) return null
  return (
    <div className="z-savebar" role="region" aria-label="Unsaved changes">
      <span className="z-savebar__text">
        <FeatherIcon name="alert-circle" size={16} />
        Unsaved changes
      </span>
      <div className="z-savebar__actions">
        <Btn
          variant="ghost"
          onClick={async () => {
            if (await alert.confirm({ title: 'Discard your changes?', text: 'Everything since your last save will be lost.', confirmText: 'Yes, discard', danger: true })) {
              onDiscard()
              void alert.info('Changes discarded')
            }
          }}
        >
          Discard
        </Btn>
        <Btn variant="primary" icon="check" onClick={onSave}>
          {saveLabel}
        </Btn>
      </div>
    </div>
  )
}

/* ---------- Notifications ---------- */

/**
 * Reports the result of an action in a SweetAlert-style dialog that closes on
 * its own. Errors stay open until dismissed.
 */
export function useToast() {
  const alert = useAlert()
  return useCallback(
    (text: string, tone: 'success' | 'error' | 'info' = 'success') => {
      void (tone === 'error' ? alert.error(text) : tone === 'info' ? alert.info(text) : alert.success(text))
    },
    [alert],
  )
}

/** Tracks a working copy of a value and whether it differs from the saved one. */
export function useDraft<T>(saved: T | undefined) {
  const [draft, setDraft] = useState<T | undefined>(saved)
  const [base, setBase] = useState(saved)
  if (saved !== base) {
    setBase(saved)
    setDraft(saved)
  }
  const dirty = draft !== undefined && saved !== undefined && JSON.stringify(draft) !== JSON.stringify(saved)
  return { draft, setDraft, dirty, discard: () => setDraft(saved) }
}
