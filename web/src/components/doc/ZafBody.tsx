import type { FigureSet } from '../../content/types'
import { useLang, useT } from '../../i18n/lang'
import type { ZafNode } from '../../lib/zafMarkdown'
import { FigureView } from '../Figure'
import { DataTable, renderInline } from '../ui'
import { AnchorHeading } from './AnchorHeading'

/** Renders parsed ZAF markup (library sections and dossier chapters). */
export function ZafBody({ nodes, figures }: { nodes: ZafNode[]; figures: FigureSet }) {
  const t = useT()
  const lang = useLang()
  return (
    <div className="prose prose--doc">
      {nodes.map((node, i) => {
        switch (node.type) {
          case 'h2':
            return (
              <AnchorHeading key={i} id={node.id}>
                {renderInline(node.text)}
              </AnchorHeading>
            )
          case 'p':
            return <p key={i}>{renderInline(node.text)}</p>
          case 'list':
            return (
              <ul key={i} className="checklist">
                {node.items.map((item, j) => (
                  <li key={j}>{renderInline(item)}</li>
                ))}
              </ul>
            )
          case 'table':
            return <DataTable key={i} head={node.head} rows={node.rows} label={t.common.decisionTable} />
          case 'figure':
            return <FigureView key={i} figure={figures[node.key]?.[lang]} />
        }
      })}
    </div>
  )
}
