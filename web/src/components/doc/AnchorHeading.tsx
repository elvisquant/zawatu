import { useState, type ReactNode } from 'react'
import { useT } from '../../i18n/lang'
import { LinkIcon } from '../Icons'

/** Section heading with a hover button that copies a deep link to it. */
export function AnchorHeading({ id, children }: { id: string; children: ReactNode }) {
  const t = useT()
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    const url = `${window.location.origin}${window.location.pathname}#${id}`
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      window.location.hash = id
    }
    history.replaceState(null, '', `#${id}`)
  }

  return (
    <h2 id={id} className="anchor-heading">
      {children}
      <button type="button" className="anchor-heading__copy" onClick={copy} aria-label={t.common.copyLink}>
        <LinkIcon />
        <span className="anchor-heading__toast" role="status">
          {copied ? t.common.copied : ''}
        </span>
      </button>
    </h2>
  )
}
