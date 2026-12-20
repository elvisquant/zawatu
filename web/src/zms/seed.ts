/**
 * Builds the first ZMS state from the site's real content: page copy from the
 * interface strings, the ZAF library index, the journal and the expertise areas.
 */
import articlesEn from '@content/articles_en.json'
import practice from '@content/practice.json'
import { caseStudy, drafted, engineeringArticles, library, practiceArticles } from 'virtual:content-index'
import journalFr from '../content/generated/journal-fr.json'
import { SITE } from '../content/site'
import type { ContentBlock } from '../content/types'
import { books } from '../content/zaf'
import { STRINGS, type Strings } from '../i18n/strings'
import { SERVICE_FEATHER } from '../lib/assets'
import { PAGE_DEFS } from './catalog'
import { SAMPLE_LIKES, sampleComments } from './sample'
import type { AboutData, Article, Block, BlockContent, BlockType, L, Lang, MediaItem, NavItem, Release, SitePage, ZBook, ZService, ZmsState } from './types'

const LANGS: Lang[] = ['en', 'fr']
const plain = (s: string) => s.replace(/\*/g, '')

export function uid(prefix = 'id'): string {
  const random = typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID().slice(0, 8) : Math.random().toString(36).slice(2, 10)
  return `${prefix}-${random}`
}

export function emptyContent(): BlockContent {
  return { eyebrow: '', title: '', body: '', ctaLabel: '', ctaLink: '', cta2Label: '', cta2Link: '', items: [], image: '', caption: '', name: '', role: '' }
}

const both = <T,>(fn: (t: Strings, lang: Lang) => T): L<T> => ({ en: fn(STRINGS.en, 'en'), fr: fn(STRINGS.fr, 'fr') })

function block(id: string, type: BlockType, fn: (t: Strings, lang: Lang) => Partial<BlockContent>): Block {
  return { id, type, visible: true, content: both((t, lang) => ({ ...emptyContent(), ...fn(t, lang) })) }
}

export function newBlock(type: BlockType): Block {
  const starter: Record<BlockType, Partial<BlockContent>> = {
    hero: { eyebrow: 'Eyebrow', title: 'A clear headline with a *key phrase.*', body: 'One or two sentences that explain the page.', ctaLabel: 'Discuss your system', ctaLink: 'contact/' },
    text: { eyebrow: 'Section', title: 'Section title', body: 'Write the paragraph here.' },
    cards: { eyebrow: 'Section', title: 'Three things to know', items: (['target', 'layers', 'check-circle'] as const).map((icon, n) => ({ title: `Card ${n + 1}`, text: 'Short supporting text.', icon })) },
    cta: { title: 'Tell us what your system *needs to do.*', body: 'Share the current environment, the problem and the outcome you need.', ctaLabel: 'Discuss your system', ctaLink: 'contact/' },
    image: { image: 'images/case-study.svg', caption: 'Caption for the image.' },
    quote: { body: 'A sentence worth quoting.', name: SITE.founder, role: 'Founder of Zawatu' },
  }
  const content = { ...emptyContent(), ...starter[type] }
  return { id: uid('blk'), type, visible: true, content: { en: { ...content, items: content.items.map((i) => ({ ...i })) }, fr: { ...content, items: content.items.map((i) => ({ ...i })) } } }
}

const cta = (id: string) =>
  block(id, 'cta', (t) => ({ title: t.cta.title, body: t.cta.text, ctaLabel: t.nav.talk, ctaLink: 'contact/', cta2Label: t.cta.options[1]!.link, cta2Link: 'zaf/' }))

const STEP_ICONS = ['compass', 'search', 'pen-tool', 'map', 'check-circle']
const ZAF_ICONS = ['target', 'key', 'link', 'trending-up']
const OUTPUT_ICONS = ['map', 'search', 'git-branch', 'flag']

/** Section content for each built-in page, taken from the published copy. */
const SECTIONS: Record<string, () => Block[]> = {
  home: () => [
    block('home-hero', 'hero', (t) => ({
      eyebrow: t.home.eyebrow,
      title: `${t.home.heroLines.join(' ')} *${t.home.heroAccent}*`,
      body: t.home.intro,
      ctaLabel: t.nav.talk,
      ctaLink: 'contact/',
      cta2Label: t.home.exploreZaf,
      cta2Link: 'zaf/',
    })),
    block('home-practice', 'cards', (t) => ({ eyebrow: t.home.practiceLabel, title: t.home.expertise.title, body: t.home.expertise.intro, items: t.services.map((s) => ({ title: s.title, text: s.desc, icon: SERVICE_FEATHER[s.icon] })) })),
    block('home-review', 'text', (t) => ({ eyebrow: t.review.eyebrow, title: t.home.reviewTitle, body: t.review.desc, ctaLabel: t.home.bento.reviewCta, ctaLink: 'consultation/' })),
    block('home-zaf', 'cards', (t) => ({ eyebrow: t.home.zafDev.eyebrow, title: t.home.zaf.title, body: t.home.zaf.intro, items: t.home.zaf.principles.map((p, i) => ({ title: p, text: '', icon: ZAF_ICONS[i] })), ctaLabel: t.home.zafDev.cta, ctaLink: 'zaf/' })),
    block('home-approach', 'cards', (t) => ({ eyebrow: t.approach.title, title: t.approach.heading, body: t.approach.intro, items: t.approach.steps.map((s, i) => ({ title: s.title, text: s.desc, icon: STEP_ICONS[i] })) })),
    block('home-founder', 'quote', (t) => ({ body: t.about.note, name: SITE.founder, role: t.about.role })),
    cta('home-cta'),
  ],
  approach: () => [
    block('approach-hero', 'hero', (t) => ({ eyebrow: t.approach.title, title: t.approach.heading, body: t.approach.intro, ctaLabel: t.nav.talk, ctaLink: 'contact/' })),
    block('approach-steps', 'cards', (t) => ({ eyebrow: t.approach.stepsEyebrow, title: t.approach.stepsTitle, items: t.approach.steps.map((s, i) => ({ title: s.title, text: s.desc, icon: STEP_ICONS[i] })) })),
    cta('approach-cta'),
  ],
  contact: () => [
    block('contact-hero', 'hero', (t) => ({ eyebrow: t.contact.eyebrow, title: t.contact.title, body: t.contact.intro })),
    block('contact-form', 'text', (t) => ({ eyebrow: t.contact.formEyebrow, title: t.contact.formTitle, body: `${t.contact.formLead}\n\n${t.contact.formNote}` })),
    block('contact-scope', 'text', (t) => ({ eyebrow: t.contact.infoEyebrow, title: t.contact.infoTitle, body: t.review.note })),
  ],
  journal: () => [
    block('journal-hero', 'hero', (t) => ({ eyebrow: t.journal.eyebrow, title: t.journal.title, body: t.journal.intro })),
    block('journal-next', 'cta', (t) => ({ title: t.journal.nextTitle, body: t.journal.nextText, ctaLabel: t.journal.nextContact, ctaLink: 'contact/', cta2Label: t.journal.nextStudy, cta2Link: 'zaf/case-study/' })),
  ],
  services: () => [
    block('services-hero', 'hero', (t) => ({ eyebrow: t.servicesPage.eyebrow, title: t.home.expertise.title, body: t.home.expertise.intro, ctaLabel: t.nav.talk, ctaLink: 'contact/', cta2Label: t.home.bento.reviewCta, cta2Link: 'consultation/' })),
    block('services-practice', 'cards', (t) => ({ eyebrow: t.home.bento.eyebrow, title: t.servicesPage.contextTitle, items: t.services.map((s) => ({ title: s.title, text: s.desc, icon: SERVICE_FEATHER[s.icon] })) })),
    block('services-ai', 'text', (t) => ({ eyebrow: t.home.aiArea, title: t.servicesPage.aiTitle, body: t.servicesPage.aiText })),
    cta('services-cta'),
  ],
  consultation: () => [
    block('consultation-hero', 'hero', (t) => ({ eyebrow: t.consultation.eyebrow, title: t.review.title, body: t.review.desc, ctaLabel: t.booking.button, ctaLink: SITE.calendly, cta2Label: t.nav.talk, cta2Link: 'contact/' })),
    block('consultation-outputs', 'cards', (t) => ({ eyebrow: t.review.outputsTitle, title: t.booking.title, body: t.booking.text, items: t.review.outputs.map((o, i) => ({ title: o, text: '', icon: OUTPUT_ICONS[i] })) })),
    block('consultation-before', 'text', (t) => ({ eyebrow: t.booking.eyebrow, title: t.booking.beforeTitle, body: t.booking.beforeText })),
    block('consultation-policy', 'text', (t) => ({ eyebrow: t.booking.policyLink, title: t.consultation.policyTitle, body: t.consultation.policy })),
  ],
  zaf: () => [
    block('zaf-hero', 'hero', (t) => ({ eyebrow: t.zaf.eyebrow, title: t.zaf.title, body: t.zaf.intro, ctaLabel: t.zaf.openBookOne, ctaLink: 'zaf/books/book-i/', cta2Label: t.zaf.publicationRules, cta2Link: 'zaf/governance/' })),
    block('zaf-map', 'text', (t) => ({ eyebrow: t.zaf.mapTitle, title: t.zaf.sequenceTitle, body: `${t.zaf.progress}\n\n${t.zaf.mapText}` })),
    block('zaf-books', 'text', (t) => ({ eyebrow: 'ZAF', title: t.zaf.booksTitle, body: t.zaf.readText })),
    block('zaf-method', 'cards', (t) => ({ eyebrow: t.zaf.methodEyebrow, title: t.zaf.methodTitle, body: t.zaf.methodText, items: t.zaf.stageNames.map((s, i) => ({ title: `${String(i + 1).padStart(2, '0')} · ${s}`, text: '' })) })),
    block('zaf-resources', 'cards', (t) => ({
      eyebrow: t.zaf.resourcesEyebrow,
      title: t.zaf.resourcesTitle,
      items: [
        { title: t.zaf.readTitle, text: t.zaf.readText, icon: 'book-open' },
        { title: t.zaf.supportTitle, text: t.zaf.supportText, icon: 'layers' },
      ],
      caption: t.zaf.note,
    })),
    cta('zaf-cta'),
  ],
  'reference-study': () => [
    block('reference-hero', 'hero', (t) => ({ eyebrow: t.dossier.eyebrow, title: t.dossier.title, body: t.dossier.intro, ctaLabel: t.dossier.start, ctaLink: 'zaf/reference-study/', cta2Label: t.dossier.caseLink, cta2Link: 'zaf/case-study/' })),
    block('reference-reading', 'text', (t) => ({ eyebrow: t.dossier.contents, title: t.dossier.readingTitle, body: `${t.dossier.readingText}\n\n${t.dossier.scope}` })),
    block('reference-method', 'text', (t) => ({ eyebrow: 'ZAF', title: t.dossier.methodTitle, body: t.dossier.methodText })),
  ],
  'case-study': () => [
    block('case-hero', 'hero', (t, lang) => ({ eyebrow: t.caseStudy.eyebrow, title: caseStudy[lang].title, body: caseStudy[lang].summary, ctaLabel: t.home.caseStudy.cta, ctaLink: 'zaf/case-study/' })),
    block('case-image', 'image', (t) => ({ image: 'images/case-study.svg', caption: t.home.caseStudy.asideNote })),
    block('case-apply', 'cta', (t) => ({ title: t.caseStudy.applyTitle, body: t.caseStudy.applyText, ctaLabel: t.caseStudy.applyCta, ctaLink: 'contact/' })),
  ],
  governance: () => [
    block('governance-hero', 'hero', (t) => ({ eyebrow: t.governance.eyebrow, title: t.governance.title, body: t.governance.subtitle })),
    ...STRINGS.en.governance.headings.map((_, i) => block(`governance-rule-${i + 1}`, 'text', (t) => ({ title: t.governance.headings[i]!, body: t.governance.paras[i]! }))),
    block('governance-next', 'text', (t) => ({ title: t.governance.nextTitle, body: t.governance.nextText })),
  ],
  changelog: () => [block('changelog-hero', 'hero', (t) => ({ eyebrow: t.changelog.eyebrow, title: t.changelog.title, body: t.changelog.subtitle }))],
  transparency: () => [
    block('transparency-hero', 'hero', (t) => ({ eyebrow: t.transparency.eyebrow, title: t.transparency.title })),
    block('transparency-text', 'text', (t) => ({ body: t.transparency.text })),
  ],
}

const PAGE_TITLES: Record<string, (t: Strings, lang: Lang) => string> = {
  home: (_, lang) => (lang === 'fr' ? 'Accueil' : 'Home'),
  approach: (t) => t.approach.title,
  contact: (t) => t.nav.contact,
  journal: (t) => t.nav.journal,
  services: (t) => t.nav.expertise,
  consultation: (t) => t.review.title,
  zaf: (t) => t.nav.zafMenu.items[0]!.title,
  'reference-study': (t) => t.nav.zafMenu.items[3]!.title,
  'case-study': (t) => t.nav.zafMenu.items[2]!.title,
  governance: (t) => t.nav.zafMenu.items[4]!.title,
  changelog: (t) => t.changelog.title,
  transparency: (t) => t.transparency.title,
}

const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december']

/** '6 November 2026' → '2026-11-06'. */
function isoFromText(text: string, fallback: string): string {
  const m = /^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/.exec(text.trim())
  const month = m ? MONTHS.indexOf(m[2]!.toLowerCase()) : -1
  return m && month >= 0 ? `${m[3]}-${String(month + 1).padStart(2, '0')}-${m[1]!.padStart(2, '0')}` : fallback
}

function blocksToMarkdown(blocks: ContentBlock[]): string {
  return blocks
    .map((b) => {
      switch (b.type) {
        case 'p':
          return b.text
        case 'h2':
          return `## ${b.text}`
        case 'note':
          return `> ${b.text}`
        case 'code':
          return '```\n' + b.text + '\n```'
        case 'list':
          return b.items.map((i) => `- ${i}`).join('\n')
        case 'table':
          return [`| ${b.headers.join(' | ')} |`, `| ${b.headers.map(() => '---').join(' | ')} |`, ...b.rows.map((r) => `| ${r.join(' | ')} |`)].join('\n')
        case 'links':
          return b.items.map(([label, url]) => `- [${label}](${url})`).join('\n')
        default:
          return ''
      }
    })
    .filter(Boolean)
    .join('\n\n')
}

function htmlToMarkdown(html: string): string {
  return html
    .replace(/<h2[^>]*>(.*?)<\/h2>/g, '\n\n## $1\n\n')
    .replace(/<li[^>]*>(.*?)<\/li>/g, '- $1\n')
    .replace(/<\/?(ul|ol)[^>]*>/g, '\n')
    .replace(/<p[^>]*>(.*?)<\/p>/g, '$1\n\n')
    .replace(/<\/?strong>/g, '**')
    .replace(/<\/?code>/g, '`')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

const firstParagraph = (markdown: string) => {
  const p = markdown.split('\n\n').find((x) => x && !x.startsWith('#')) ?? ''
  return p.length > 220 ? `${p.slice(0, 217).replace(/\s+\S*$/, '')}…` : p
}

function seedArticles(now: string): Article[] {
  const practiceBySlug = new Map(practice.articles.map((a) => [a.slug, a]))
  const engineeringBySlug = new Map((articlesEn as { slug: string; body: string }[]).map((a) => [a.slug, a]))
  const fromPractice = practiceArticles.map((a): Article => {
    const source = practiceBySlug.get(a.slug)!
    return {
      id: a.slug,
      slug: a.slug,
      category: a.category,
      cover: `images/journal/${a.slug}.svg`,
      author: SITE.founder,
      status: 'published',
      published: a.published,
      title: { en: a.en.title, fr: a.fr.title },
      summary: { en: a.en.summary, fr: a.fr.summary },
      body: { en: blocksToMarkdown(source.en.blocks as ContentBlock[]), fr: blocksToMarkdown(source.fr.blocks as ContentBlock[]) },
      likes: SAMPLE_LIKES[a.slug] ?? 0,
      updatedAt: now,
    }
  })
  const fromEngineering = engineeringArticles.map((a, i): Article => {
    const en = htmlToMarkdown(engineeringBySlug.get(a.slug)?.body ?? '')
    const fr = (journalFr[i]?.sections ?? []).map((s) => `## ${s.heading}\n\n${s.text}`).join('\n\n')
    return {
      id: a.slug,
      slug: a.slug,
      category: a.category,
      cover: `images/journal/${a.slug}.svg`,
      author: SITE.founder,
      status: 'published',
      published: a.published,
      title: { en: a.en.title, fr: a.fr.title },
      summary: { en: firstParagraph(en), fr: firstParagraph(fr) },
      body: { en, fr },
      likes: SAMPLE_LIKES[a.slug] ?? 0,
      updatedAt: now,
    }
  })
  return [...fromPractice, ...fromEngineering]
}

function seedBooks(): ZBook[] {
  return books.map((b) => ({
    slug: b.slug,
    roman: b.roman,
    title: { ...b.title },
    summary: { ...b.summary },
    status: b.status,
    sections: b.sections.map((s) => ({
      id: s.id,
      number: s.number,
      slug: s.slug,
      title: { ...s.title },
      status: drafted[s.id] ? s.status : s.status,
      version: drafted[s.id]?.version ?? '0.0.0',
      updatedAt: drafted[s.id]?.date ?? library.date,
    })),
  }))
}

function seedReleases(): Release[] {
  return STRINGS.en.changelog.entries.map((e, i) => ({
    id: `rel-${i}`,
    version: e.version,
    date: isoFromText(e.date, library.date),
    text: { en: e.text, fr: STRINGS.fr.changelog.entries[i]?.text ?? e.text },
  }))
}

function seedServices(now: string): ZService[] {
  return STRINGS.en.services.map((s, i) => {
    const fr = STRINGS.fr.services[i]!
    return {
      slug: s.slug,
      icon: SERVICE_FEATHER[s.icon],
      visible: true,
      title: { en: s.title, fr: fr.title },
      short: { en: s.short, fr: fr.short },
      desc: { en: s.desc, fr: fr.desc },
      deliverables: { en: [...s.deliverables], fr: [...fr.deliverables] },
      updatedAt: now,
    }
  })
}

const BUILT_IN_MEDIA: [string, string][] = [
  ['images/case-study.svg', 'Worked example illustration'],
  ...practiceArticles.map((a): [string, string] => [`images/journal/${a.slug}.svg`, `Journal cover · ${a.en.title}`]),
  ...engineeringArticles.map((a): [string, string] => [`images/journal/${a.slug}.svg`, `Journal cover · ${a.en.title}`]),
  ['og-image.png', 'Sharing image (English)'],
  ['og-image-fr.png', 'Sharing image (French)'],
  ['favicon.svg', 'Zawatu symbol'],
  ['apple-touch-icon.png', 'App icon'],
]

function seedMedia(): MediaItem[] {
  return BUILT_IN_MEDIA.map(([src, alt]) => ({
    id: src,
    name: src.split('/').pop()!,
    src,
    type: src.endsWith('.svg') ? 'image/svg+xml' : 'image/png',
    size: 0,
    alt,
    builtIn: true,
    uploadedAt: library.date,
  }))
}

function seedNav(): NavItem[] {
  const item = (id: string, link: string, label: L<string>, children: NavItem[] = []): NavItem => ({ id, link, label, visible: true, children })
  return [
    item('nav-expertise', 'services/', both((t) => t.nav.expertise), [
      ...STRINGS.en.services.map((s, i) => item(`nav-svc-${s.slug}`, `services/${s.slug}/`, both((t) => t.services[i]!.title))),
      item('nav-review', 'consultation/', both((t) => t.nav.expertiseMenu.reviewTitle)),
      item('nav-all-expertise', 'services/', both((t) => t.nav.expertiseMenu.all)),
    ]),
    item(
      'nav-zaf',
      'zaf/',
      both((t) => t.nav.zaf),
      STRINGS.en.nav.zafMenu.items.map((z, i) => item(`nav-zaf-${i}`, z.to, both((t) => t.nav.zafMenu.items[i]!.title))),
    ),
    item('nav-approach', 'approach/', both((t) => t.nav.approach)),
    item('nav-journal', 'blog/', both((t) => t.nav.journal)),
    item('nav-about', 'about/', both((t) => t.nav.about)),
  ]
}

const CAREER_ICONS = ['code', 'users', 'layers', 'compass']
const AREA_ICONS = ['share-2', 'database', 'code', 'server', 'cpu']

export function seedAbout(): AboutData {
  const en = STRINGS.en.about
  const fr = STRINGS.fr.about
  return {
    name: SITE.founder,
    role: { en: en.role, fr: fr.role },
    location: { en: en.location, fr: fr.location },
    email: SITE.technicalEmail,
    linkedin: SITE.linkedin,
    photo: '',
    title: { en: en.title, fr: fr.title },
    intro: { en: en.intro, fr: fr.intro },
    body: { en: en.body, fr: fr.body },
    note: { en: en.note, fr: fr.note },
    timeline: en.timeline.map((item, i) => ({
      id: `tl-${i + 1}`,
      icon: CAREER_ICONS[i] ?? 'briefcase',
      org: item.org,
      stage: { en: item.stage, fr: fr.timeline[i]?.stage ?? item.stage },
      role: { en: item.role, fr: fr.timeline[i]?.role ?? item.role },
      desc: { en: item.desc, fr: fr.timeline[i]?.desc ?? item.desc },
    })),
    areas: en.tableRows.map(([area, experience, deliverables], i) => {
      const f = fr.tableRows[i] ?? []
      return {
        id: `ar-${i + 1}`,
        icon: AREA_ICONS[i] ?? 'layers',
        area: { en: area ?? '', fr: f[0] ?? '' },
        experience: { en: experience ?? '', fr: f[1] ?? '' },
        deliverables: { en: deliverables ?? '', fr: f[2] ?? '' },
      }
    }),
    updatedAt: library.date + 'T09:00:00.000Z',
  }
}

export function seedState(): ZmsState {
  const now = new Date().toISOString()
  const pages: SitePage[] = PAGE_DEFS.map((def) => {
    const sections = SECTIONS[def.id]!()
    const hero = sections.find((s) => s.type === 'hero')
    return {
      id: def.id,
      path: def.path,
      group: def.group,
      builtIn: true,
      status: 'published',
      title: both((t, lang) => PAGE_TITLES[def.id]!(t, lang)),
      seo: {
        title: def.id === 'home' ? both((t) => t.meta.homeTitle) : both((t, lang) => plain(hero?.content[lang].title || PAGE_TITLES[def.id]!(t, lang))),
        description: def.id === 'home' ? both((t) => t.meta.siteDescription) : both((t, lang) => hero?.content[lang].body || t.meta.siteDescription),
      },
      showInNav: ['services', 'zaf', 'approach', 'journal'].includes(def.id),
      sections,
      updatedAt: library.date + 'T09:00:00.000Z',
    }
  })
  const releases = seedReleases()
  const articles = seedArticles(now)
  return {
    version: 2,
    pages,
    about: seedAbout(),
    articles,
    comments: sampleComments(
      articles.map((a) => a.id),
      SITE.founder,
    ),
    books: seedBooks(),
    releases,
    services: seedServices(now),
    media: seedMedia(),
    nav: seedNav(),
    settings: {
      siteName: SITE.name,
      tagline: both((t) => t.footer.tagline),
      description: both((t) => t.meta.siteDescription),
      defaultLang: 'en',
      email: SITE.email,
      technicalEmail: SITE.technicalEmail,
      whatsapp: SITE.whatsappDisplay,
      calendly: SITE.calendly,
      linkedin: SITE.linkedin,
      facebook: SITE.facebook,
      address: `${SITE.address.building}, ${SITE.address.floor}, ${SITE.address.country}`,
      ctaLabel: both((t) => t.nav.talk),
      ctaLink: 'contact/',
      account: { name: SITE.founder, email: 'admin@zawatu.com', role: 'Owner' },
    },
    activity: [
      { id: uid('act'), at: now, area: 'system', action: 'Workspace created', target: 'Seeded from the live site content' },
      ...releases
        .filter((r) => /^\d/.test(r.version))
        .map((r) => ({ id: `act-${r.id}`, at: `${r.date}T10:00:00.000Z`, area: 'zaf' as const, action: 'Published release', target: `ZAF ${r.version}`, link: '/zms/zaf/?tab=releases' })),
    ],
  }
}

export { LANGS }
