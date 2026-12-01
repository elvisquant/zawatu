import { useEffect, useState } from 'react'
import { cx } from '../ui'

export interface TocItem {
  id: string
  text: string
}

/** "On this page" list that highlights the heading currently being read. */
export function OnThisPage({ items, title }: { items: TocItem[]; title: string }) {
  const [active, setActive] = useState(items[0]?.id ?? '')

  useEffect(() => {
    const targets = items.map((i) => document.getElementById(i.id)).filter((el): el is HTMLElement => Boolean(el))
    if (!targets.length) return
    const update = () => {
      const offset = 140
      let current = targets[0]!.id
      for (const el of targets) {
        if (el.getBoundingClientRect().top - offset <= 0) current = el.id
        else break
      }
      setActive(current)
    }
    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
    }
  }, [items])

  if (!items.length) return null
  return (
    <nav className="toc" aria-label={title}>
      <p className="toc__title">{title}</p>
      <ol className="toc__list">
        {items.map((item) => (
          <li key={item.id}>
            <a href={`#${item.id}`} className={cx('toc__link', active === item.id && 'is-active')} aria-current={active === item.id ? 'location' : undefined}>
              {item.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}
