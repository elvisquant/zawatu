/**
 * Builds `virtual:content-index`: a small, always-in-sync summary of the
 * repository's content/*.json files (catalogue, headings, reading times).
 *
 * Listing pages, navigation and search import this index; the heavy section
 * bodies are only loaded by the reader pages that need them.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Plugin } from 'vite'

const VIRTUAL_ID = 'virtual:content-index'
const RESOLVED_ID = '\0' + VIRTUAL_ID

type Lang = 'en' | 'fr'
type Localized<T> = Record<Lang, T>

interface Block {
  type: string
  text?: string
  items?: unknown[]
  headers?: string[]
  rows?: string[][]
}

const LANGS: Lang[] = ['en', 'fr']

const words = (text: string) => (text.match(/[\p{L}\p{N}_]+/gu) ?? []).length
const minutes = (count: number) => Math.max(1, Math.ceil(count / 200))
const subheads = (body: string) => [...body.matchAll(/^## (.+)$/gm)].map((m) => m[1]!.trim())

function blockWords(blocks: Block[]) {
  return blocks.reduce(
    (sum, b) =>
      sum +
      words(String(b.text ?? '')) +
      words((b.items ?? []).map((x) => (Array.isArray(x) ? x.join(' ') : String(x))).join(' ')) +
      words(JSON.stringify(b.rows ?? [])),
    0,
  )
}

/** Splits the worked case study into its nine numbered ZAF stages. */
function caseStages(blocks: Block[]) {
  const stages: { number: string; heading: string; preview: unknown }[] = []
  let current: { number: string; heading: string; blocks: Block[] } | null = null
  const flush = () => {
    if (!current) return
    const p = current.blocks.find((b) => b.type === 'p')
    const list = current.blocks.find((b) => b.type === 'list')
    const table = current.blocks.find((b) => b.type === 'table')
    const preview = p
      ? { type: 'p', text: p.text }
      : list
        ? { type: 'list', items: (list.items ?? []).slice(0, 4) }
        : table
          ? { type: 'table', headers: table.headers, rows: (table.rows ?? []).slice(0, 3) }
          : null
    stages.push({ number: current.number, heading: current.heading, preview })
  }
  for (const block of blocks) {
    const match = block.type === 'h2' ? /^(\d{2}) \/ (.+)$/.exec(block.text ?? '') : null
    if (match) {
      flush()
      current = { number: match[1]!, heading: match[2]!, blocks: [] }
    } else if (block.type === 'links') {
      flush()
      current = null
    } else if (current) {
      current.blocks.push(block)
    }
  }
  flush()
  return stages
}

export function contentIndex(contentDir: string): Plugin {
  const files = {
    library: join(contentDir, 'zaf_library.json'),
    dossier: join(contentDir, 'zaf_dossier.json'),
    practice: join(contentDir, 'practice.json'),
    articles: join(contentDir, 'articles_en.json'),
    journalFr: join(contentDir, '..', 'web', 'src', 'content', 'generated', 'journal-fr.json'),
  }
  const read = (file: string) => JSON.parse(readFileSync(file, 'utf8'))

  return {
    name: 'zawatu-content-index',
    resolveId(id) {
      return id === VIRTUAL_ID ? RESOLVED_ID : null
    },
    load(id) {
      if (id !== RESOLVED_ID) return null
      for (const file of Object.values(files)) this.addWatchFile(file)

      const lib = read(files.library)
      const bookOne = lib.books.find((b: { roman: string }) => b.roman === 'I')
      const drafted: Record<string, unknown> = {}
      for (const s of bookOne.sections) {
        if (s.status !== 'draft') continue
        const doc = s.number === 1 ? lib.firstSection : lib.draftSections[s.id]
        if (!doc) continue
        drafted[s.id] = {
          slug: s.slug,
          version: doc.version,
          date: doc.date ?? lib.date,
          author: doc.author,
          review: doc.review,
          minutes: Object.fromEntries(LANGS.map((l) => [l, minutes(words(doc.body[l]))])),
          subheads: Object.fromEntries(LANGS.map((l) => [l, subheads(doc.body[l])])),
        }
      }
      const library = {
        version: lib.version,
        date: lib.date,
        owner: lib.owner,
        publisher: lib.publisher,
        activeBook: lib.activeBook,
        books: lib.books,
      }

      const dos = read(files.dossier)
      const dossier = {
        edition: dos.edition,
        date: dos.date,
        chapters: dos.chapters.map((c: { number: number; slug: string } & Localized<{ title: string; body: string }>) => ({
          number: c.number,
          slug: c.slug,
          title: { en: c.en.title, fr: c.fr.title },
          subheads: { en: subheads(c.en.body), fr: subheads(c.fr.body) },
        })),
      }

      const practice = read(files.practice)
      const practiceArticles = practice.articles.map(
        (a: { slug: string; category: string; cover: string } & Localized<{ title: string; summary: string; blocks: Block[] }>) => ({
          slug: a.slug,
          category: a.category,
          cover: a.cover,
          published: '2026-11-05',
          ...Object.fromEntries(
            LANGS.map((l) => [l, { title: a[l].title, summary: a[l].summary, minutes: minutes(blockWords(a[l].blocks)) }]),
          ),
        }),
      )
      const caseStudy = {
        slug: practice.case.slug,
        ...Object.fromEntries(
          LANGS.map((l) => [
            l,
            { title: practice.case[l].title, summary: practice.case[l].summary, stages: caseStages(practice.case[l].blocks) },
          ]),
        ),
      }

      const journalFr = read(files.journalFr) as { title: string; cover: string; sections: { heading: string; text: string }[] }[]
      const engineering = read(files.articles).filter((a: { track: string }) => a.track === 'engineering')
      const engineeringArticles = engineering.map(
        (a: { slug: string; category: string; cover: string; published: string; title: string; body: string }, i: number) => {
          const fr = journalFr[i]!
          const frWords = fr.sections.reduce((n, s) => n + words(s.heading + ' ' + s.text), 0)
          return {
            slug: a.slug,
            category: a.category,
            published: a.published,
            en: { title: a.title, cover: a.cover, minutes: minutes(words(a.body.replace(/<[^>]+>/g, ' '))) },
            fr: { title: fr.title, cover: fr.cover, minutes: minutes(frWords) },
          }
        },
      )

      const exports = { library, drafted, dossier, practiceArticles, engineeringArticles, caseStudy }
      return Object.entries(exports)
        .map(([name, value]) => `export const ${name} = ${JSON.stringify(value)};`)
        .join('\n')
    },
  }
}
