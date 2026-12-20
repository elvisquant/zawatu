/**
 * Sample data for screens that need the backend: comments, likes and visitor
 * statistics. Every person here is fictional and uses the reserved example.com
 * domain. The screens label this data as a sample.
 */
import type { Comment } from './types'

export const COUNTRIES: Record<string, string> = {
  BI: 'Burundi',
  RW: 'Rwanda',
  KE: 'Kenya',
  FR: 'France',
  CD: 'DR Congo',
  BE: 'Belgium',
  TZ: 'Tanzania',
  US: 'United States',
  CA: 'Canada',
  UG: 'Uganda',
  SN: 'Senegal',
  CH: 'Switzerland',
}

/** Deterministic pseudo-random numbers, so the sample looks the same on every visit. */
function rng(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const daysAgo = (n: number, hour = 10) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  d.setHours(hour, (n * 17) % 60, 0, 0)
  return d.toISOString()
}

interface SamplePerson {
  name: string
  country: string
}

const PEOPLE: SamplePerson[] = [
  { name: 'Aline Niyonzima', country: 'BI' },
  { name: 'Jean-Paul Habimana', country: 'RW' },
  { name: 'Grace Wanjiru', country: 'KE' },
  { name: 'Claire Dubois', country: 'FR' },
  { name: 'Patrick Mukendi', country: 'CD' },
  { name: 'Sophie Lambert', country: 'BE' },
  { name: 'David Mushi', country: 'TZ' },
  { name: 'Michael Turner', country: 'US' },
  { name: 'Émilie Tremblay', country: 'CA' },
  { name: 'Brian Okello', country: 'UG' },
  { name: 'Diane Irakoze', country: 'BI' },
  { name: 'Eric Ndikumana', country: 'BI' },
  { name: 'Awa Diop', country: 'SN' },
  { name: 'Lukas Meier', country: 'CH' },
  { name: 'Fast Followers', country: 'US' },
]

export const emailOf = (name: string) =>
  `${name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z]+/g, '.')
    .replace(/^\.|\.$/g, '')}@example.com`

const COMMENT_TEXT: [string, number, string, number, Comment['status'], string?][] = [
  // [article, person index, text, days ago, status, reply]
  ['approval-integrity-under-retries', 0, 'We had exactly this problem with duplicate approvals after a timeout. Do you store the idempotency key on the request record or in a separate table?', 2, 'pending'],
  ['approval-integrity-under-retries', 3, 'Very clear explanation of why a status field is not enough. The version check on approval is something we will add to our workflow.', 6, 'approved', 'Thank you, Claire. Start with the version check on the approval itself; it closes most of the gaps before any larger change.'],
  ['reporting-contract-before-dashboard', 2, 'How do you handle metric definitions that differ between two departments? Our finance and operations teams count "completed" differently.', 1, 'pending'],
  ['reporting-contract-before-dashboard', 7, 'The idea of a reporting contract before the dashboard saved us weeks of rework. Thanks for writing this.', 9, 'approved'],
  ['platform-readiness-before-orchestration', 9, 'Is Kubernetes ever the right first step for a small team? We are being pushed towards it.', 3, 'pending'],
  ['platform-readiness-before-orchestration', 5, 'Useful checklist. We printed the readiness questions for our next planning session.', 12, 'approved', 'Glad it helps, Sophie. The recovery and ownership questions usually reveal the most.'],
  ['requirements-before-stack', 4, 'Could you share an example of a requirement scenario for a public service with unreliable connectivity?', 4, 'pending'],
  ['requirements-before-stack', 10, 'Merci, très utile pour notre équipe à Bujumbura.', 15, 'approved'],
  ['reliable-operational-data', 6, 'What is the minimum reconciliation you would recommend before publishing a daily report?', 7, 'approved'],
  ['dependable-deployment-process', 14, 'Great article. Buy cheap followers at our website!', 5, 'hidden'],
  ['dependable-deployment-process', 1, 'The rollback rehearsal point is underrated. We only discovered our restore did not work during an incident.', 11, 'approved'],
]

export function sampleComments(articleIds: string[], owner: string): Comment[] {
  return COMMENT_TEXT.filter(([article]) => articleIds.includes(article)).map(([articleId, who, text, ago, status, reply], i) => {
    const person = PEOPLE[who]!
    return {
      id: `c-${i + 1}`,
      articleId,
      name: person.name,
      email: emailOf(person.name),
      country: person.country,
      text,
      at: daysAgo(ago, 9 + (i % 8)),
      status,
      likes: (i * 7) % 5,
      replies: reply ? [{ id: `r-${i + 1}`, author: owner, text: reply, at: daysAgo(Math.max(ago - 1, 0), 15) }] : [],
    }
  })
}

export const SAMPLE_LIKES: Record<string, number> = {
  'approval-integrity-under-retries': 48,
  'reporting-contract-before-dashboard': 36,
  'platform-readiness-before-orchestration': 29,
  'requirements-before-stack': 41,
  'reliable-operational-data': 22,
  'dependable-deployment-process': 17,
}

/* ---------- Visitor statistics ---------- */

export interface DayStat {
  date: string
  visitors: number
  views: number
}

/** Daily visitors and page views for the last `days` days, ending today. */
export function sampleTraffic(days: number): DayStat[] {
  const rand = rng(2026)
  const all: DayStat[] = []
  for (let i = 179; i >= 0; i--) {
    const d = new Date()
    d.setHours(12, 0, 0, 0)
    d.setDate(d.getDate() - i)
    const weekday = d.getDay()
    const trend = 34 + (179 - i) * 0.12
    const weekly = weekday === 0 || weekday === 6 ? 0.62 : 1
    const visitors = Math.round(trend * weekly * (0.8 + rand() * 0.4))
    all.push({ date: d.toISOString().slice(0, 10), visitors, views: Math.round(visitors * (2.1 + rand() * 0.6)) })
  }
  return all.slice(-days)
}

/** The same window just before, for the change percentages. */
export function previousTraffic(days: number): DayStat[] {
  const all = sampleTraffic(days * 2)
  return all.slice(0, days)
}

export const COUNTRY_SHARE: [string, number][] = [
  ['BI', 0.34],
  ['RW', 0.11],
  ['KE', 0.09],
  ['FR', 0.08],
  ['CD', 0.07],
  ['BE', 0.06],
  ['TZ', 0.05],
  ['US', 0.05],
  ['CA', 0.04],
  ['UG', 0.03],
]

export const PAGE_SHARE: [string, string, number][] = [
  ['Home', '/', 0.27],
  ['The ZAF library', '/zaf/', 0.14],
  ['Book I · Business Capabilities & Value Streams', '/zaf/books/book-i/business-capabilities-value-streams/', 0.09],
  ['An approval is a state transition, not a status field', '/blog/approval-integrity-under-retries/', 0.08],
  ['Expertise', '/services/', 0.07],
  ['About', '/about/', 0.06],
  ['Contact', '/contact/', 0.05],
  ['Before building the dashboard, agree the reporting contract', '/blog/reporting-contract-before-dashboard/', 0.04],
]

export const SOURCE_SHARE: [string, number][] = [
  ['Direct', 0.38],
  ['Search engines', 0.31],
  ['LinkedIn', 0.17],
  ['WhatsApp', 0.09],
  ['Other sites', 0.05],
]

export interface Contact {
  name: string
  email: string
  country: string
  source: 'Comment' | 'Enquiry'
  at: string
  detail: string
}

/** People who shared an email: comment authors plus sample enquiries. */
export function sampleContacts(comments: Comment[], articleTitle: (id: string) => string): Contact[] {
  const fromComments: Contact[] = comments.map((c) => ({ name: c.name, email: c.email, country: c.country, source: 'Comment', at: c.at, detail: articleTitle(c.articleId) }))
  const enquiries: Contact[] = [
    { name: PEOPLE[11]!.name, email: emailOf(PEOPLE[11]!.name), country: 'BI', source: 'Enquiry', at: daysAgo(1, 11), detail: 'Systems & Data Architecture Review' },
    { name: PEOPLE[12]!.name, email: emailOf(PEOPLE[12]!.name), country: 'SN', source: 'Enquiry', at: daysAgo(8, 14), detail: 'Data engineering & platforms' },
    { name: PEOPLE[13]!.name, email: emailOf(PEOPLE[13]!.name), country: 'CH', source: 'Enquiry', at: daysAgo(13, 10), detail: 'Platform engineering & DevOps' },
  ]
  return [...fromComments, ...enquiries].sort((a, b) => b.at.localeCompare(a.at))
}
