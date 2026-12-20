/**
 * ZMS (Zawatu Management System) data model.
 *
 * This is the shape the future backend will serve. Until it exists, the whole
 * state lives in the browser (localStorage), seeded from the site's real content.
 */
import type { Lang, Status } from '../content/types'

export type { Lang, Status }
export type L<T> = Record<Lang, T>

export type PageStatus = 'published' | 'draft' | 'hidden'
export type PageGroup = 'Main' | 'Expertise' | 'ZAF' | 'Legal' | 'Custom'

export type BlockType = 'hero' | 'text' | 'cards' | 'cta' | 'image' | 'quote'

export interface BlockItem {
  title: string
  text: string
  /** Feather icon name, chosen in the icon picker. Empty for none. */
  icon?: string
}

/** Every field a block can hold; each block type uses a subset. */
export interface BlockContent {
  eyebrow: string
  title: string
  body: string
  ctaLabel: string
  ctaLink: string
  cta2Label: string
  cta2Link: string
  items: BlockItem[]
  image: string
  caption: string
  name: string
  role: string
}

export interface Block {
  id: string
  type: BlockType
  visible: boolean
  content: L<BlockContent>
}

export interface SitePage {
  id: string
  /** Relative site path: '' is home, 'about/' is About. */
  path: string
  group: PageGroup
  builtIn: boolean
  status: PageStatus
  title: L<string>
  seo: { title: L<string>; description: L<string> }
  showInNav: boolean
  sections: Block[]
  updatedAt: string
}

export type ArticleStatus = 'published' | 'draft' | 'scheduled'

export interface Article {
  id: string
  slug: string
  category: string
  cover: string
  author: string
  status: ArticleStatus
  published: string
  title: L<string>
  summary: L<string>
  body: L<string>
  likes: number
  updatedAt: string
}

export type CommentStatus = 'pending' | 'approved' | 'hidden'

export interface Reply {
  id: string
  author: string
  text: string
  at: string
}

export interface Comment {
  id: string
  articleId: string
  name: string
  email: string
  country: string
  text: string
  at: string
  status: CommentStatus
  likes: number
  replies: Reply[]
}

export interface ZSection {
  id: string
  number: number
  slug: string
  title: L<string>
  status: Status
  version: string
  updatedAt: string
}

export interface ZBook {
  slug: string
  roman: string
  title: L<string>
  summary: L<string>
  status: Status
  sections: ZSection[]
}

export interface Release {
  id: string
  version: string
  date: string
  text: L<string>
}

export interface ZService {
  slug: string
  /** Feather icon name. */
  icon: string
  visible: boolean
  title: L<string>
  short: L<string>
  desc: L<string>
  deliverables: L<string[]>
  updatedAt: string
}

export interface MediaItem {
  id: string
  name: string
  src: string
  type: string
  size: number
  alt: string
  builtIn: boolean
  /** Large uploads are kept for this session only (browser storage is limited). */
  sessionOnly?: boolean
  uploadedAt: string
}

export interface NavItem {
  id: string
  label: L<string>
  link: string
  visible: boolean
  children: NavItem[]
}

export interface Settings {
  siteName: string
  tagline: L<string>
  description: L<string>
  defaultLang: Lang
  email: string
  technicalEmail: string
  whatsapp: string
  calendly: string
  linkedin: string
  facebook: string
  address: string
  ctaLabel: L<string>
  ctaLink: string
  account: { name: string; email: string; role: string }
}

export interface TimelineEntry {
  id: string
  icon: string
  org: string
  stage: L<string>
  role: L<string>
  desc: L<string>
}

export interface ExperienceArea {
  id: string
  icon: string
  area: L<string>
  experience: L<string>
  deliverables: L<string>
}

export interface AboutData {
  name: string
  role: L<string>
  location: L<string>
  email: string
  linkedin: string
  photo: string
  title: L<string>
  intro: L<string>
  body: L<string>
  note: L<string>
  timeline: TimelineEntry[]
  areas: ExperienceArea[]
  updatedAt: string
}

export type ActivityArea = 'pages' | 'about' | 'journal' | 'comments' | 'zaf' | 'expertise' | 'media' | 'navigation' | 'settings' | 'system'

export interface Activity {
  id: string
  at: string
  area: ActivityArea
  action: string
  target: string
  link?: string
}

export interface ZmsState {
  version: 2
  pages: SitePage[]
  about: AboutData
  articles: Article[]
  comments: Comment[]
  books: ZBook[]
  releases: Release[]
  services: ZService[]
  media: MediaItem[]
  nav: NavItem[]
  settings: Settings
  activity: Activity[]
}
