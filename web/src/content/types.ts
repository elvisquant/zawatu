export type Lang = 'en' | 'fr'
export type Localized<T> = Record<Lang, T>

export type Status = 'draft' | 'planned' | 'review' | 'accepted' | 'deprecated' | 'withdrawn'

export interface LibrarySection {
  number: number
  id: string
  slug: string
  title: Localized<string>
  status: Status
}

export interface Book {
  roman: string
  slug: string
  title: Localized<string>
  summary: Localized<string>
  status: Status
  structure: string
  sections: LibrarySection[]
}

export interface LibraryIndex {
  version: string
  date: string
  owner: string
  publisher: string
  activeBook: string
  books: Book[]
}

export interface DraftedMeta {
  slug: string
  version: string
  date: string
  author: string
  review: string
  minutes: Localized<number>
  subheads: Localized<string[]>
}

export interface DossierChapterMeta {
  number: number
  slug: string
  title: Localized<string>
  subheads: Localized<string[]>
}

export interface DossierIndex {
  edition: string
  date: string
  chapters: DossierChapterMeta[]
}

export interface PracticeArticleMeta {
  slug: string
  category: string
  cover: string
  published: string
  en: { title: string; summary: string; minutes: number }
  fr: { title: string; summary: string; minutes: number }
}

export interface EngineeringArticleMeta {
  slug: string
  category: string
  published: string
  en: { title: string; cover: string; minutes: number }
  fr: { title: string; cover: string; minutes: number }
}

export type StagePreview =
  | { type: 'p'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | null

export interface CaseStage {
  number: string
  heading: string
  preview: StagePreview
}

export interface CaseStudyIndex {
  slug: string
  en: { title: string; summary: string; stages: CaseStage[] }
  fr: { title: string; summary: string; stages: CaseStage[] }
}

/** Structured blocks used by the worked case study and the long-form analyses. */
export type ContentBlock =
  | { type: 'p' | 'h2' | 'note' | 'code'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | { type: 'diagram'; kind: string }
  | { type: 'links'; items: [string, string][] }

export interface Figure {
  title: string
  svg: string
  caption: string
}

export type FigureSet = Record<string, Localized<Figure>>
