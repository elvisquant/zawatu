import { headingId } from '../content/zaf'

/**
 * Parser for the lightweight markup used by ZAF section and dossier bodies:
 *   ## 4.1 Heading         → section heading with a stable anchor
 *   | a | b |              → table rows (first row is the header)
 *   - item                 → list item
 *   {{figure:key}}         → figure placeholder
 *   any other line         → its own paragraph
 *   **bold**               → strong emphasis (inline)
 */
export type ZafNode =
  | { type: 'h2'; id: string; text: string }
  | { type: 'p'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'table'; head: string[]; rows: string[][] }
  | { type: 'figure'; key: string }

const cells = (line: string) =>
  line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((c) => c.trim())

export function parseZaf(text: string): ZafNode[] {
  const lines = text.split('\n').map((l) => l.trim())
  const nodes: ZafNode[] = []
  let i = 0
  while (i < lines.length) {
    const line = lines[i]!
    if (!line) {
      i++
      continue
    }
    const figure = /^\{\{figure:([\w-]+)\}\}$/.exec(line)
    if (figure) {
      nodes.push({ type: 'figure', key: figure[1]! })
      i++
    } else if (line.startsWith('## ')) {
      const heading = line.slice(3).trim()
      nodes.push({ type: 'h2', id: headingId(heading, i), text: heading })
      i++
    } else if (line.startsWith('|')) {
      const rows: string[][] = []
      while (i < lines.length && lines[i]!.startsWith('|')) rows.push(cells(lines[i++]!))
      const [head = [], ...body] = rows
      nodes.push({ type: 'table', head, rows: body })
    } else if (line.startsWith('- ')) {
      const items: string[] = []
      while (i < lines.length && lines[i]!.startsWith('- ')) items.push(lines[i++]!.slice(2).trim())
      nodes.push({ type: 'list', items })
    } else {
      nodes.push({ type: 'p', text: line })
      i++
    }
  }
  return nodes
}

export const headingsOf = (nodes: ZafNode[]) =>
  nodes.filter((n): n is Extract<ZafNode, { type: 'h2' }> => n.type === 'h2').map(({ id, text }) => ({ id, text }))
