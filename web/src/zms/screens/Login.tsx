import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router'
import { Logo } from '../../components/Logo'
import { StripeGradient } from '../../components/StripeGradient'
import { useAlert } from '../alert'
import { signIn, useSession } from '../auth'
import { Icon, siteUrl, useTitle } from '../ui'

/** Only follow redirects that stay inside the ZMS. */
function safeNext(next: string | null): string {
  return next && next.startsWith('/zms/') && !next.startsWith('/zms/login') ? next : '/zms/'
}

export default function Login() {
  useTitle('Sign in')
  const session = useSession()
  const navigate = useNavigate()
  const alert = useAlert()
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
      const session = await signIn(email, password, remember)
      navigate(next, { replace: true })
      void alert.success(`Welcome back, ${session.name.split(' ')[0]}`, 'You are signed in to ZMS.')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Sign-in failed.'
      setError(message)
      setBusy(false)
      void alert.error('Sign-in failed', message)
    }
  }

  return (
    <div className="zl">
      <div className="zl__bg" aria-hidden="true">
        <StripeGradient className="s-hero__canvas" />
      </div>

      <main className="zl__card">
        <a href={siteUrl('')} className="zl__logo" aria-label="Zawatu home">
          <Logo height={24} />
        </a>
        <h1 className="zl__title">Sign in</h1>
        <p className="zl__lead">Zawatu Management System</p>

        <form className="zl__form" onSubmit={submit} noValidate>
          {error && (
            <p className="zl__msg zl__msg--error" role="alert">
              <Icon name="alert-circle" size={15} />
              {error}
            </p>
          )}
          <label className="zl__input">
            <span className="z-sr">Email</span>
            <Icon name="mail" size={16} />
            <input id="zl-email" className="z-input" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" autoFocus />
          </label>
          <label className="zl__input">
            <span className="z-sr">Password</span>
            <Icon name="lock" size={16} />
            <input id="zl-password" className="z-input" type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" />
            <button type="button" className="zl__eye" onClick={() => setShowPassword((s) => !s)} aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword}>
              <Icon name={showPassword ? 'eye-off' : 'eye'} size={16} />
            </button>
          </label>
          <div className="zl__row">
            <label className="zl__check">
              <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
              <span>Remember me</span>
            </label>
            <button type="button" className="zl__link" onClick={() => setForgot((f) => !f)}>
              Forgot password?
            </button>
          </div>
          {forgot && (
            <p className="zl__msg">
              <Icon name="info" size={15} />
              Password reset arrives with the backend.
            </p>
          )}
          <button type="submit" className="z-btn z-btn--primary zl__submit" disabled={busy}>
            {busy ? <span className="zl__spinner" aria-hidden="true" /> : null}
            <span>{busy ? 'Signing in…' : 'Sign in'}</span>
          </button>
        </form>

        <a href={siteUrl('')} className="zl__back">
          <Icon name="arrow-left" size={14} />
          Back to zawatu.com
        </a>
      </main>
    </div>
  )
}
