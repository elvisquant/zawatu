import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'

/**
 * Scrolls to the top on navigation, or to the target of a #hash once the
 * (possibly lazy-loaded) page has rendered it. Moves focus to <main> so
 * screen-reader users start at the new content.
 */
export function ScrollManager() {
  const { pathname, hash } = useLocation()
  const first = useRef(true)

  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    let frame = 0
    let attempts = 0
    const id = decodeURIComponent(hash.slice(1))
    const tick = () => {
      const target = id ? document.getElementById(id) : null
      if (target) {
        target.scrollIntoView({ block: 'start' })
        return
      }
      if (id && attempts++ < 60) {
        frame = requestAnimationFrame(tick)
        return
      }
      window.scrollTo({ top: 0 })
    }
    if (!id) {
      window.scrollTo({ top: 0 })
      document.getElementById('main')?.focus({ preventScroll: true })
    } else {
      tick()
    }
    return () => cancelAnimationFrame(frame)
  }, [pathname, hash])

  return null
}
