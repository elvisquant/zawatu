import { engineeringArticles, practiceArticles } from 'virtual:content-index'
import type { Service } from '../i18n/strings'
import { formatDate, useLang, useT } from '../i18n/lang'
import { FeatherIcon, type FeatherName } from './FeatherIcon'
import { asset } from '../lib/assets'
import { HoverArrow, ServiceGlyph } from './Icons'
import { L, cx } from './ui'

export function ServiceCard({ service, index }: { service: Service; index: number }) {
  return (
    <L to={`services/${service.slug}/`} className="service-card">
      <span className="service-card__top">
        <span className="service-card__icon">
          <ServiceGlyph kind={service.icon} />
        </span>
        <span className="service-card__index">0{index + 1}</span>
      </span>
      <span className="service-card__title">{service.title}</span>
      <span className="service-card__desc">{service.desc}</span>
      <span className="service-card__more">
        <HoverArrow />
      </span>
    </L>
  )
}

export interface JournalItem {
  slug: string
  kind: 'analysis' | 'note'
  category: string
  cover: string
  title: string
  summary?: string
  minutes: number
  published: string
}

/** All journal entries for a language, newest analyses first. */
export function useJournal(): JournalItem[] {
  const lang = useLang()
  return [
    ...practiceArticles.map((a) => ({
      slug: a.slug,
      kind: 'analysis' as const,
      category: a.category,
      cover: a.cover,
      title: a[lang].title,
      summary: a[lang].summary,
      minutes: a[lang].minutes,
      published: a.published,
    })),
    ...engineeringArticles.map((a) => ({
      slug: a.slug,
      kind: 'note' as const,
      category: a.category,
      cover: a[lang].cover,
      title: a[lang].title,
      minutes: a[lang].minutes,
      published: a.published,
    })),
  ]
}

const COVERS: Record<string, { tone: string; icon: FeatherName }> = {
  'System Design': { tone: 'cover--dark', icon: 'share-2' },
  'Data Engineering': { tone: 'cover--sage', icon: 'database' },
  'Platform Engineering': { tone: 'cover--warm', icon: 'server' },
  DevOps: { tone: 'cover--warm', icon: 'server' },
}

/** Stripe-style article card: soft gradient cover, colour icon, sentence-case title. */
export function ArticleCard({ item }: { item: JournalItem }) {
  const t = useT()
  const lang = useLang()
  const cover = COVERS[item.category] ?? { tone: 'cover--dark', icon: 'share-2' as FeatherName }
  return (
    <L to={`blog/${item.slug}/`} className="article-card">
      <span className={cx('article-card__cover', cover.tone)} aria-hidden="true">
        <img className="article-card__img" src={asset(`images/journal/${item.slug}.svg`)} alt="" width="400" height="200" loading="lazy" decoding="async" />
        <span className="article-card__icon">
          <FeatherIcon name={cover.icon} size={18} />
        </span>
        <span className="article-card__cover-text">{item.cover}</span>
      </span>
      <span className="article-card__body">
        <span className="article-card__meta">
          {item.category} · {item.kind === 'analysis' ? t.journal.analysis : t.journal.note}
        </span>
        <span className="article-card__title">{item.title}</span>
        {item.summary && <span className="article-card__summary">{item.summary}</span>}
        <span className="article-card__foot">
          <span>
            {formatDate(item.published, lang)} · {item.minutes} {t.common.minRead}
          </span>
          <span className="article-card__read">
            {t.journal.read} <span aria-hidden="true">›</span>
          </span>
        </span>
      </span>
    </L>
  )
}
