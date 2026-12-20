import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router'
import { Logo } from '../../components/Logo'
import { StripeGradient } from '../../components/StripeGradient'
import { withEm } from '../../components/ui'
import { DEMO_ACCOUNT, signIn, useSession } from '../auth'
import { Icon, siteUrl, useTitle } from '../ui'

/** Only follow redirects that stay inside the ZMS. */
function safeNext(next: string | null): string {
  return next && next.startsWith('/zms/') && !next.startsWith('/zms/login') ? next : '/zms/'
}

export default function Login() {
  useTitle('Sign in')
  const session = useSession()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const next = safeNext(params.get('next'))
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [forgot, setForgot] = useState(false)
  const [busy, setBusy] = useState(false)

  if (session && !busy) return <Navigate to={next} replace />

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    if (!email.trim() || !password) {
      setError('Enter your email and password.')
      return
    }
    setBusy(true)
    try {
      await signIn(email, password, remember)
      navigate(next, { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed.')
      setBusy(false)
    }
  }

  return (
    <div className="zl">
      <div className="zl__band" aria-hidden="true">
        <StripeGradient className="s-hero__canvas" />
      </div>
      <header className="zl__top">
        <a href={siteUrl('')} className="zl__logo" aria-label="Zawatu home">
          <Logo height={28} />
        </a>
        <a href={siteUrl('')} className="zl__back">
          <Icon name="chevron-left" size={15} />
          Back to zawatu.com
        </a>
      </header>

      <main className="zl__main">
        <div className="zl__card">
          <p className="z-eyebrow">ZMS · Zawatu Management System</p>
          <h1 className="zl__title">{withEm('Sign in to your *workspace.*')}</h1>
          <p className="zl__lead">Manage the pages, the ZAF library, the journal and the settings of zawatu.com.</p>

          <form className="zl__form" onSubmit={submit} noValidate>
            {error && (
              <p className="zl__error" role="alert">
                <Icon name="alert-circle" size={16} />
                {error}
              </p>
            )}
            <div className="z-field">
              <label className="z-field__label" htmlFor="zl-email">
                Email
              </label>
              <span className="zl__input">
                <Icon name="mail" size={16} />
                <input id="zl-email" className="z-input" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@zawatu.com" autoFocus />
              </span>
            </div>
            <div className="z-field">
              <div className="z-field__top">
                <label className="z-field__label" htmlFor="zl-password">
                  Password
                </label>
                <button type="button" className="zl__link" onClick={() => setForgot((f) => !f)}>
                  Forgot password?
                </button>
              </div>
              <span className="zl__input">
                <Icon name="lock" size={16} />
                <input id="zl-password" className="z-input" type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
                <button type="button" className="zl__eye" onClick={() => setShowPassword((s) => !s)} aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword}>
                  <Icon name={showPassword ? 'eye-off' : 'eye'} size={16} />
                </button>
              </span>
            </div>
            {forgot && (
              <p className="zl__info">
                <Icon name="info" size={15} />
                Password reset will be available when the backend is connected. Until then, use the account you were given.
              </p>
            )}
            <label className="zl__check">
              <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
              <span>Keep me signed in for 14 days</span>
            </label>
            <button type="submit" className="z-btn z-btn--primary zl__submit" disabled={busy}>
              {busy ? <span className="zl__spinner" aria-hidden="true" /> : <Icon name="unlock" size={16} />}
              <span>{busy ? 'Signing in…' : 'Sign in'}</span>
            </button>
          </form>

          {import.meta.env.DEV && (
            <div className="zl__demo">
              <p>
                <strong>Test account</strong> (shown in development only)
                <br />
                <code>{DEMO_ACCOUNT.email}</code> · <code>{DEMO_ACCOUNT.password}</code>
              </p>
              <button
                type="button"
                className="z-btn z-btn--secondary z-btn--sm"
                onClick={() => {
                  setEmail(DEMO_ACCOUNT.email)
                  setPassword(DEMO_ACCOUNT.password)
                }}
              >
                Fill in
              </button>
            </div>
          )}
        </div>
        <p className="zl__foot">
          <Icon name="shield" size={14} />
          Design preview: sign-in and edits stay in this browser until the backend is connected.
        </p>
      </main>
    </div>
  )
}
