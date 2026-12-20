import { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

/**
 * SweetAlert-style dialogs in the ZMS design: an animated icon, a title, an
 * optional text, and either a single OK (with an auto-close timer) or a
 * Cancel/Confirm pair. Every action in the admin reports through these.
 */
export type AlertKind = 'success' | 'error' | 'warning' | 'info' | 'question'

export interface AlertOptions {
  kind: AlertKind
  title: string
  text?: string
  /** Shows a Cancel button; the promise resolves true only on Confirm. */
  cancelable?: boolean
  confirmText?: string
  cancelText?: string
  /** Red confirm button, for deletions. */
  danger?: boolean
  /** Closes on its own after this many milliseconds. */
  timer?: number
}

interface AlertApi {
  fire: (o: AlertOptions) => Promise<boolean>
  success: (title: string, text?: string) => Promise<boolean>
  error: (title: string, text?: string) => Promise<boolean>
  info: (title: string, text?: string) => Promise<boolean>
  confirm: (o: { title: string; text?: string; confirmText?: string; danger?: boolean; kind?: AlertKind }) => Promise<boolean>
}

const AlertContext = createContext<AlertApi | null>(null)

interface Open extends AlertOptions {
  id: number
  resolve: (ok: boolean) => void
}

export function AlertProvider({ children }: { children: ReactNode }) {
  const [current, setCurrent] = useState<Open | null>(null)
  const counter = useRef(0)

  const fire = useCallback(
    (o: AlertOptions) =>
      new Promise<boolean>((resolve) => {
        setCurrent((prev) => {
          prev?.resolve(!prev.cancelable)
          return { ...o, id: ++counter.current, resolve }
        })
      }),
    [],
  )

  const api = useMemo<AlertApi>(
    () => ({
      fire,
      success: (title, text) => fire({ kind: 'success', title, text, timer: 1800 }),
      error: (title, text) => fire({ kind: 'error', title, text }),
      info: (title, text) => fire({ kind: 'info', title, text, timer: 2600 }),
      confirm: ({ title, text, confirmText = 'Yes, continue', danger = false, kind = danger ? 'warning' : 'question' }) =>
        fire({ kind, title, text, cancelable: true, confirmText, cancelText: 'Cancel', danger }),
    }),
    [fire],
  )

  const close = useCallback((ok: boolean) => {
    setCurrent((prev) => {
      prev?.resolve(ok)
      return null
    })
  }, [])

  return (
    <AlertContext.Provider value={api}>
      {children}
      {current && <AlertDialog key={current.id} alert={current} onClose={close} />}
    </AlertContext.Provider>
  )
}

export function useAlert(): AlertApi {
  const api = useContext(AlertContext)
  if (!api) throw new Error('useAlert must be used inside AlertProvider')
  return api
}

function AlertDialog({ alert, onClose }: { alert: Open; onClose: (ok: boolean) => void }) {
  const titleId = useId()
  const textId = useId()
  const confirmRef = useRef<HTMLButtonElement>(null)
  const [leaving, setLeaving] = useState(false)

  const finish = useCallback(
    (ok: boolean) => {
      setLeaving(true)
      window.setTimeout(() => onClose(ok), 140)
    },
    [onClose],
  )

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    confirmRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') finish(false)
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      previous?.focus?.()
    }
  }, [finish])

  useEffect(() => {
    if (!alert.timer) return
    const t = window.setTimeout(() => finish(true), alert.timer)
    return () => window.clearTimeout(t)
  }, [alert.timer, finish])

  return createPortal(
    <div className={leaving ? 'z-swal-backdrop is-leaving' : 'z-swal-backdrop'} onMouseDown={(e) => e.target === e.currentTarget && finish(!alert.cancelable)}>
      <div className={`z-swal z-swal--${alert.kind}`} role={alert.cancelable ? 'alertdialog' : 'dialog'} aria-modal="true" aria-labelledby={titleId} aria-describedby={alert.text ? textId : undefined}>
        <AlertIcon kind={alert.kind} />
        <h2 id={titleId} className="z-swal__title">
          {alert.title}
        </h2>
        {alert.text && (
          <p id={textId} className="z-swal__text">
            {alert.text}
          </p>
        )}
        <div className="z-swal__actions">
          {alert.cancelable && (
            <button type="button" className="z-btn z-btn--secondary" onClick={() => finish(false)}>
              {alert.cancelText ?? 'Cancel'}
            </button>
          )}
          <button ref={confirmRef} type="button" className={alert.danger ? 'z-btn z-btn--danger z-btn--danger-solid' : 'z-btn z-btn--primary'} onClick={() => finish(true)}>
            {alert.confirmText ?? 'OK'}
          </button>
        </div>
        {alert.timer && (
          <span className="z-swal__timer" aria-hidden="true">
            <span style={{ animationDuration: `${alert.timer}ms` }} />
          </span>
        )}
      </div>
    </div>,
    document.body,
  )
}

function AlertIcon({ kind }: { kind: AlertKind }) {
  return (
    <span className={`z-swal__icon z-swal__icon--${kind}`} aria-hidden="true">
      <svg viewBox="0 0 52 52" width="64" height="64">
        <circle className="z-swal__ring" cx="26" cy="26" r="24" />
        {kind === 'success' && <path className="z-swal__mark" d="M15 27 l7 7 l15 -16" />}
        {kind === 'error' && <path className="z-swal__mark" d="M18 18 L34 34 M34 18 L18 34" />}
        {kind === 'warning' && <path className="z-swal__mark" d="M26 15 L26 29 M26 36 L26 36.5" />}
        {kind === 'info' && <path className="z-swal__mark" d="M26 16 L26 16.5 M26 23 L26 37" />}
        {kind === 'question' && <path className="z-swal__mark" d="M20.5 20.5 a5.5 5.5 0 1 1 8.5 4.6 c-1.9 1.3 -3 2.4 -3 4.9 M26 36 L26 36.5" />}
      </svg>
    </span>
  )
}
