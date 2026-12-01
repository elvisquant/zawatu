import { drafted, library } from 'virtual:content-index'
import type { Book, LibrarySection } from './types'

export { library, drafted }

export const books: Book[] = library.books

export const pad2 = (n: number | string) => String(n).padStart(2, '0')

/** Book catalogue versions recorded in the editorial history (Book I is the only versioned book). */
export const bookVersion = (book: Book) => (book.roman === 'I' ? '0.4.0' : '0.0.0')

export const isReadable = (section: LibrarySection) => section.status === 'draft' && Boolean(drafted[section.id])

export const totalSections = books.reduce((n, b) => n + b.sections.length, 0)
export const draftedCount = books.reduce((n, b) => n + b.sections.filter(isReadable).length, 0)

export const findBook = (slug: string | undefined) => books.find((b) => b.slug === slug)

export const bookPath = (book: Book) => `zaf/books/${book.slug}/`

/** Readable sections open in the reader; planned sections anchor into their book's contents. */
export function sectionPath(book: Book, section: LibrarySection): string {
  return isReadable(section)
    ? `zaf/books/${book.slug}/${section.slug}/`
    : `zaf/books/${book.slug}/#section-${pad2(section.number)}`
}

/** `4.1 Purpose and decisions supported` → `section-4-1` (matches the published anchors). */
export function headingId(heading: string, fallback = 0): string {
  const key = /^(\d+)\.(\d+)/.exec(heading)
  return key ? `section-${key[1]}-${key[2]}` : `section-x-${fallback}`
}
