import { engineeringArticles, practiceArticles } from 'virtual:content-index'
import { books } from '../content/zaf'
import { STRINGS } from '../i18n/strings'
import type { PageGroup } from './types'

/** The site's standalone pages, in the order they appear in the ZMS page list. */
export const PAGE_DEFS: { id: string; path: string; group: PageGroup }[] = [
  { id: 'home', path: '', group: 'Main' },
  { id: 'approach', path: 'approach/', group: 'Main' },
  { id: 'contact', path: 'contact/', group: 'Main' },
  { id: 'journal', path: 'blog/', group: 'Main' },
  { id: 'services', path: 'services/', group: 'Expertise' },
  { id: 'consultation', path: 'consultation/', group: 'Expertise' },
  { id: 'zaf', path: 'zaf/', group: 'ZAF' },
  { id: 'reference-study', path: 'zaf/reference-study/', group: 'ZAF' },
  { id: 'case-study', path: 'zaf/case-study/', group: 'ZAF' },
  { id: 'governance', path: 'zaf/governance/', group: 'ZAF' },
  { id: 'changelog', path: 'zaf/changelog/', group: 'ZAF' },
  { id: 'transparency', path: 'transparency/', group: 'Legal' },
]

export const ARTICLE_IDS = [...practiceArticles.map((a) => a.slug), ...engineeringArticles.map((a) => a.slug)]

/** ZMS screens. Each gets a static shell on GitHub Pages so deep links load directly. */
export const ZMS_SCREENS = [
  '',
  'login/',
  'pages/',
  'about/',
  'journal/',
  'journal/new/',
  'comments/',
  'zaf/',
  'zaf/books/new/',
  'zaf/sections/new/',
  'zaf/releases/new/',
  'expertise/',
  'expertise/new/',
  'visitors/',
  'visitors/page-views/',
  'visitors/countries/',
  'visitors/people/',
  'settings/',
]

/** Every ZMS URL that gets a static shell: screens plus the editors of seeded content. */
export function zmsPaths(): string[] {
  return [
    ...ZMS_SCREENS.map((s) => `/zms/${s}`),
    ...PAGE_DEFS.map((p) => `/zms/pages/${p.id}/`),
    ...ARTICLE_IDS.map((id) => `/zms/journal/${id}/`),
    ...books.map((b) => `/zms/zaf/books/${b.slug}/`),
    ...books.flatMap((b) => b.sections.map((s) => `/zms/zaf/sections/${s.id}/`)),
    ...STRINGS.en.changelog.entries.map((_, i) => `/zms/zaf/releases/rel-${i}/`),
    ...STRINGS.en.services.map((s) => `/zms/expertise/${s.slug}/`),
  ]
}
