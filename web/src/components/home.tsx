import { useEffect, useState } from 'react'
import { books, isReadable, library, pad2 } from '../content/zaf'
import { useLang, useT } from '../i18n/lang'
import { ColorIcon, type ColorIconName } from './ColorIcon'
import { L } from './ui'

/** Types and erases each string in turn; renders the first string in full until hydrated. */
function useTyped(strings: string[], speed = 42, backSpeed = 22, hold = 1900) {
  const [state, setState] = useState({ i: 0, n: strings[0]?.length ?? 0, deleting: false })

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const current = strings[state.i] ?? ''
    let delay = state.deleting ? backSpeed : speed
    let next = { ...state, n: state.n + (state.deleting ? -1 : 1) }
    if (!state.deleting && state.n >= current.length) {
      delay = hold
      next = { ...state, deleting: true }
    } else if (state.deleting && state.n <= 0) {
      delay = 350
      next = { i: (state.i + 1) % strings.length, n: 0, deleting: false }
    }
    const id = window.setTimeout(() => setState(next), delay)
    return () => window.clearTimeout(id)
  }, [state, strings, speed, backSpeed, hold])

  return (strings[state.i] ?? '').slice(0, state.n)
}

/** Terminal window (reference design) reporting the live ZAF library status. */
export function Terminal() {
  const t = useT()
  const lang = useLang()
  const term = t.home.terminal
  const bookOne = books[0]!
  const done = bookOne.sections.filter(isReadable).length
  const next = bookOne.sections.find((s) => !isReadable(s))
  const typed = useTyped(t.home.zaf.principles)

  return (
    <figure className="terminal" aria-label={term.title}>
      <div className="terminal__bar" aria-hidden="true">
        <i />
        <i />
        <i />
        <span>{term.title}</span>
      </div>
      <div className="terminal__body">
        <p>
          <span className="terminal__arrow" aria-hidden="true">
            ➜
          </span>
          <span className="terminal__path">~/zaf</span>
          <span className="terminal__cmd">{term.status}</span>
        </p>
        <p className="terminal__out">{term.library(library.version)}</p>
        <p className="terminal__out">{term.book(bookOne.title[lang], done, bookOne.sections.length)}</p>
        {next && <p className="terminal__out terminal__out--muted">{term.next(pad2(next.number), next.title[lang])}</p>}
        <p className="terminal__gap">
          <span className="terminal__arrow" aria-hidden="true">
            ➜
          </span>
          <span className="terminal__path">~/zaf</span>
          <span className="terminal__cmd">{term.principles}</span>
        </p>
        <p className="terminal__out terminal__typed" aria-hidden="true">
          {typed}
          <span className="terminal__caret" />
        </p>
        <p className="sr-only">{t.home.zaf.principles.join(' · ')}</p>
      </div>
    </figure>
  )
}



/** Practice areas as a continuously sliding marquee with colour icons. */
export function PracticeRow() {
  const t = useT()
  const items: { key: string; to: string; icon: ColorIconName; label: string }[] = [
    ...t.services.map((s) => ({ key: s.slug, to: `services/${s.slug}/`, icon: s.icon as ColorIconName, label: s.short })),
    { key: 'ai', to: 'services/data-engineering/', icon: 'ai', label: t.home.aiArea },
  ]
  // Two identical halves (each holding the items twice) slide by exactly one half.
  // Only the first five links are exposed to assistive technology and the keyboard.
  return (
    <section className="practice-row" aria-label={t.home.practiceLabel}>
      <p className="practice-row__label">{t.home.practiceLabel}</p>
      <div className="marquee">
        <div className="marquee__track">
          {[0, 1].map((half) => (
            <ul key={half} className="marquee__list" aria-hidden={half === 1 || undefined}>
              {[0, 1].flatMap((round) =>
                items.map((item) => {
                  const hidden = half === 1 || round === 1
                  return (
                    <li key={`${round}-${item.key}`} aria-hidden={hidden || undefined}>
                      <L to={item.to} tabIndex={hidden ? -1 : undefined} className="marquee__item">
                        <ColorIcon name={item.icon} />
                        {item.label}
                      </L>
                    </li>
                  )
                }),
              )}
            </ul>
          ))}
        </div>
      </div>
    </section>
  )
}
