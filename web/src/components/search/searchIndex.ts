import { dossier, engineeringArticles, practiceArticles } from 'virtual:content-index'
import { books, drafted, headingId, pad2, sectionPath } from '../../content/zaf'
import type { Lang } from '../../content/types'
import type { Strings } from '../../i18n/strings'

export type SearchGroup = 'pages' | 'library' | 'headings' | 'dossier' | 'journal'

export interface SearchEntry {
  group: SearchGroup
  title: string
  meta: string
  to: string
  haystack: string
}

export const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()

function entry(group: SearchGroup, title: string, meta: string, to: string, extra = ''): SearchEntry {
  // Headings match on their own text, not on the parent section named in `meta`.
  const clean = (s: string) => s.replace(/\*/g, '')
  const haystack = group === 'headings' ? title : `${title} ${meta} ${extra}`
  return { group, title: clean(title), meta: clean(meta), to, haystack: normalize(clean(haystack)) }
}

/** Builds the client-side index for one language. */
export function buildIndex(lang: Lang, t: Strings): SearchEntry[] {
  const out: SearchEntry[] = []
  const pages: [string, string, string][] = [
    [t.meta.homeTitle, 'Zawatu', ''],
    [t.nav.expertise, t.home.expertise.title, 'services/'],
    [t.review.title, t.review.desc, 'consultation/'],
    [t.approach.title, t.approach.heading, 'approach/'],
    [t.zaf.title, t.zaf.intro, 'zaf/'],
    [t.governance.title, t.governance.subtitle, 'zaf/governance/'],
    [t.changelog.title, t.changelog.subtitle, 'zaf/changelog/'],
    [t.nav.zafMenu.items[2]!.title, t.nav.zafMenu.items[2]!.desc, 'zaf/case-study/'],
    [t.nav.zafMenu.items[3]!.title, t.dossier.intro, 'zaf/reference-study/'],
    [t.journal.title, t.journal.intro, 'blog/'],
    [t.nav.about, t.about.title, 'about/'],
    [t.nav.contact, t.contact.title, 'contact/'],
    [t.transparency.title, 'Zawatu', 'transparency/'],
  ]
  for (const [title, meta, to] of pages) out.push(entry('pages', title, meta, to))
  for (const s of t.services) out.push(entry('pages', s.title, s.desc, `services/${s.slug}/`, s.deliverables.join(' ')))

  for (const book of books) {
    out.push(entry('library', `${t.zaf.book} ${book.roman} · ${book.title[lang]}`, book.summary[lang], `zaf/books/${book.slug}/`))
    for (const s of book.sections) {
      out.push(entry('library', s.title[lang], `${s.id} · ${t.status[s.status]}`, sectionPath(book, s)))
      const meta = drafted[s.id]
      if (!meta) continue
      meta.subheads[lang].forEach((h, i) =>
        out.push(entry('headings', h, `${s.id} · ${s.title[lang]}`, `${sectionPath(book, s)}#${headingId(h, i)}`)),
      )
    }
  }

  for (const c of dossier.chapters) {
    out.push(entry('dossier', `${pad2(c.number)} · ${c.title[lang]}`, t.dossier.title, `zaf/documentation/${c.slug}/`, c.subheads[lang].join(' ')))
  }

  for (const a of practiceArticles) out.push(entry('journal', a[lang].title, a.category, `blog/${a.slug}/`, a[lang].summary))
  for (const a of engineeringArticles) out.push(entry('journal', a[lang].title, a.category, `blog/${a.slug}/`))
  return out
}

/** Every query term must match; titles that start with the query rank first. */
export function search(index: SearchEntry[], query: string, limit = 40): SearchEntry[] {
  const q = normalize(query.trim())
  if (!q) {
    const pages = index.filter((e) => e.group === 'pages').slice(0, 8)
    const bookPages = index.filter((e) => e.group === 'library' && /^zaf\/books\/[^/]+\/$/.test(e.to))
    return [...pages, ...bookPages]
  }
  const terms = q.split(/\s+/)
  return index
    .filter((e) => terms.every((term) => e.haystack.includes(term)))
    .map((e) => {
      const title = normalize(e.title)
      const score = (title.startsWith(q) ? 0 : title.includes(q) ? 1 : 2) + (e.group === 'headings' ? 0.5 : 0)
      return { e, score }
    })
    .sort((a, b) => a.score - b.score)
    .slice(0, limit)
    .map(({ e }) => e)
}
