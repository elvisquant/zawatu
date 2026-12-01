import { dossier, engineeringArticles, practiceArticles } from 'virtual:content-index'
import { books, isReadable } from './content/zaf'
import { STRINGS } from './i18n/strings'

/** Every prerendered page, relative and ending in `/` ('' is the home page). */
export function pagePaths(): string[] {
  const paths = [
    '',
    'services/',
    ...STRINGS.en.services.map((s) => `services/${s.slug}/`),
    'consultation/',
    'approach/',
    'about/',
    'contact/',
    'blog/',
    ...practiceArticles.map((a) => `blog/${a.slug}/`),
    ...engineeringArticles.map((a) => `blog/${a.slug}/`),
    'transparency/',
    'zaf/',
    'zaf/governance/',
    'zaf/changelog/',
    'zaf/case-study/',
    'zaf/reference-study/',
    ...dossier.chapters.map((c) => `zaf/documentation/${c.slug}/`),
  ]
  for (const book of books) {
    paths.push(`zaf/books/${book.slug}/`)
    for (const s of book.sections) if (isReadable(s)) paths.push(`zaf/books/${book.slug}/${s.slug}/`)
  }
  return paths
}

/** Router paths for both editions: `/zaf/` and `/fr/zaf/`. */
export function routePaths(): string[] {
  return pagePaths().flatMap((p) => [`/${p}`, `/fr/${p}`])
}
