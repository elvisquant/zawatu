import { useId, useMemo, useState } from 'react'
import { CtaBand } from '../components/blocks'
import { ArticleCard, useJournal } from '../components/cards'
import { FeatherIcon } from '../components/FeatherIcon'
import { normalize } from '../components/search/searchIndex'
import { GradientHero, SHead } from '../components/stripe'
import { Container, L, cx } from '../components/ui'
import { formatDate, useLang, useT } from '../i18n/lang'
import { asset } from '../lib/assets'
import { Seo } from '../lib/head'

export default function Journal() {
  const t = useT()
  const lang = useLang()
  const items = useJournal()
  const searchId = useId()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<string | null>(null)
  const featured = items[0]

  const categories = useMemo(() => [...new Set(items.map((i) => i.category))], [items])
  const visible = items.filter((item) => {
    if (category && item.category !== category) return false
    const q = normalize(query.trim())
    return !q || normalize(`${item.title} ${item.category} ${item.summary ?? ''} ${item.cover}`).includes(q)
  })

  return (
    <>
      <Seo title={t.nav.journal} description={t.journal.intro} />
      <GradientHero
        eyebrow={t.journal.eyebrow}
        title={t.journal.title}
        intro={t.journal.intro}
        aside={
          featured && (
            <L to={`blog/${featured.slug}/`} className="feature-post">
              <span className="feature-post__cover">
                <img src={asset(`images/journal/${featured.slug}.svg`)} alt="" width="400" height="200" decoding="async" />
                <span className="feature-post__tag">{t.journal.featured}</span>
              </span>
              <span className="feature-post__body">
                <span className="article-card__meta">
                  {featured.category} · {featured.kind === 'analysis' ? t.journal.analysis : t.journal.note}
                </span>
                <span className="feature-post__title">{featured.title}</span>
                {featured.summary && <span className="article-card__summary">{featured.summary}</span>}
                <span className="article-card__foot">
                  <span>
                    {formatDate(featured.published, lang)} · {featured.minutes} {t.common.minRead}
                  </span>
                  <span className="article-card__read">
                    {t.journal.readAnalysis} <span aria-hidden="true">›</span>
                  </span>
                </span>
              </span>
            </L>
          )
        }
      />

      <section className="s-section" aria-labelledby="all-articles">
        <Container>
          <SHead id="all-articles" eyebrow={t.journal.eyebrow} title={t.journal.allArticles} />
          <div className="toolbar toolbar--s">
            <div className="toolbar__search">
              <label htmlFor={searchId} className="sr-only">
                {t.journal.searchLabel}
              </label>
              <FeatherIcon name="search" size={16} />
              <input id={searchId} type="search" placeholder={t.journal.searchPlaceholder} value={query} onChange={(e) => setQuery(e.target.value)} />
            </div>
            <div className="chips" role="group" aria-label={t.journal.searchLabel}>
              <button type="button" className={cx('chip', !category && 'is-active')} aria-pressed={!category} onClick={() => setCategory(null)}>
                {t.journal.all}
              </button>
              {categories.map((c) => (
                <button key={c} type="button" className={cx('chip', category === c && 'is-active')} aria-pressed={category === c} onClick={() => setCategory(category === c ? null : c)}>
                  {c}
                </button>
              ))}
            </div>
            <p className="toolbar__count" role="status">
              {t.journal.count(visible.length)}
            </p>
          </div>
          {visible.length ? (
            <div className="article-grid">
              {visible.map((item) => (
                <ArticleCard key={item.slug} item={item} />
              ))}
            </div>
          ) : (
            <p className="empty">{t.journal.none}</p>
          )}
        </Container>
      </section>
      <CtaBand />
    </>
  )
}
