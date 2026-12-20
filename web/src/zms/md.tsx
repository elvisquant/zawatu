import type { ReactNode } from 'react'

/** Inline Markdown: **bold**, *italic*, `code` and [links](url). Produces React nodes, never raw HTML. */
function inline(text: string): ReactNode[] {
  const out: ReactNode[] = []
  const pattern = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g
  let last = 0
  let i = 0
  for (const m of text.matchAll(pattern)) {
    const token = m[0]
    if (m.index! > last) out.push(text.slice(last, m.index))
    if (token.startsWith('**')) out.push(<strong key={i++}>{token.slice(2, -2)}</strong>)
    else if (token.startsWith('`')) out.push(<code key={i++}>{token.slice(1, -1)}</code>)
    else if (token.startsWith('[')) {
      const [, label, url] = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token)!
      const safe = /^(https?:|mailto:|\/|#|[a-z0-9-]+\/)/i.test(url!) ? url : '#'
      out.push(
        <a key={i++} href={safe} target="_blank" rel="noopener noreferrer">
          {label}
        </a>,
      )
    } else out.push(<em key={i++}>{token.slice(1, -1)}</em>)
    last = m.index! + token.length
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}

/** Block Markdown used by journal articles: headings, lists, quotes, code, tables, paragraphs. */
export function Markdown({ source }: { source: string }) {
  const lines = source.replace(/\r\n/g, '\n').split('\n')
  const blocks: ReactNode[] = []
  let i = 0
  let key = 0
  while (i < lines.length) {
    const line = lines[i]!
    if (!line.trim()) {
      i++
      continue
    }
    if (line.startsWith('```')) {
      const code: string[] = []
      i++
      while (i < lines.length && !lines[i]!.startsWith('```')) code.push(lines[i++]!)
      i++
      blocks.push(
        <pre key={key++}>
          <code>{code.join('\n')}</code>
        </pre>,
      )
      continue
    }
    const heading = /^(#{2,4})\s+(.*)$/.exec(line)
    if (heading) {
      const level = heading[1]!.length
      blocks.push(level === 2 ? <h2 key={key++}>{inline(heading[2]!)}</h2> : <h3 key={key++}>{inline(heading[2]!)}</h3>)
      i++
      continue
    }
    if (/^\s*[-*]\s+/.test(line)) {
      const items: string[] = []
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i]!)) items.push(lines[i++]!.replace(/^\s*[-*]\s+/, ''))
      blocks.push(
        <ul key={key++}>
          {items.map((it, j) => (
            <li key={j}>{inline(it)}</li>
          ))}
        </ul>,
      )
      continue
    }
    if (line.startsWith('>')) {
      const quote: string[] = []
      while (i < lines.length && lines[i]!.startsWith('>')) quote.push(lines[i++]!.replace(/^>\s?/, ''))
      blocks.push(<blockquote key={key++}>{inline(quote.join(' '))}</blockquote>)
      continue
    }
    if (line.startsWith('|')) {
      const rows: string[][] = []
      while (i < lines.length && lines[i]!.startsWith('|')) {
        const cells = lines[i++]!.replace(/^\||\|$/g, '').split('|').map((c) => c.trim())
        if (!cells.every((c) => /^-+$/.test(c))) rows.push(cells)
      }
      const [head, ...body] = rows
      blocks.push(
        <div key={key++} className="zmd-table">
          <table>
            <thead>
              <tr>{head?.map((c, j) => <th key={j}>{inline(c)}</th>)}</tr>
            </thead>
            <tbody>
              {body.map((r, j) => (
                <tr key={j}>
                  {r.map((c, k) => (
                    <td key={k}>{inline(c)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      )
      continue
    }
    const para: string[] = []
    while (i < lines.length && lines[i]!.trim() && !/^(#{2,4}\s|```|>|\||\s*[-*]\s)/.test(lines[i]!)) para.push(lines[i++]!)
    blocks.push(<p key={key++}>{inline(para.join(' '))}</p>)
  }
  return <div className="zmd">{blocks}</div>
}

export const wordCount = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0)
export const readingMinutes = (s: string) => Math.max(1, Math.round(wordCount(s) / 220))
