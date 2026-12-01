import type { Figure } from '../content/types'
import { useT } from '../i18n/lang'

/**
 * Renders an exported SVG figure (trusted, generated from the repository's own
 * figure modules) with its title label and caption.
 */
export function FigureView({ figure }: { figure: Figure | undefined }) {
  const t = useT()
  if (!figure) return null
  return (
    <figure className="figure">
      <div className="figure__label">
        <span className="figure__tag">{t.common.figure}</span>
        {figure.title}
      </div>
      <div
        className="figure__canvas"
        tabIndex={0}
        role="region"
        aria-label={figure.title || t.common.scrollRegion}
        dangerouslySetInnerHTML={{ __html: figure.svg }}
      />
      {figure.caption && <figcaption className="figure__caption">{figure.caption}</figcaption>}
    </figure>
  )
}
