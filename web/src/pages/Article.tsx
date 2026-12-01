import { useParams } from 'react-router'
import articlesEn from '@content/articles_en.json'
import practice from '@content/practice.json'
import journalFr from '../content/generated/journal-fr.json'
import practiceFigures from '../content/generated/figures-practice.json'
import { Blocks } from '../components/blocks'
import { FeatherIcon } from '../components/FeatherIcon'
import { GradientHero, SHead, WindowBar } from '../components/stripe'
import { Button, Container } from '../components/ui'
import { asset } from '../lib/assets'
import type { ContentBlock, FigureSet } from '../content/types'
import { formatDate, useLang, useT } from '../i18n/lang'
import { engineeringArticles, practiceArticles } from 'virtual:content-index'
import { Seo } from '../lib/head'
import NotFound from './NotFound'

interface EngineeringSource {
  slug: string
  track: string
  body: string
}

export default function Article() {
  const t = useT()
  const lang = useLang()
  const { slug } = useParams()

  const analysis = practiceArticles.find((a) => a.slug === slug)
  const note = engineeringArticles.find((a) => a.slug === slug)
  if (!analysis && !note) return <NotFound />

  let meta: { title: string; summary: string; minutes: number; category: string; published: string }
  let body
  if (analysis) {
    const source = practice.articles.find((a) => a.slug === slug)!
    meta = { ...analysis[lang], category: analysis.category, published: analysis.published }
    body = <Blocks blocks={source[lang].blocks as ContentBlock[]} figures={practiceFigures as FigureSet} />
  } else {
    const position = engineeringArticles.findIndex((a) => a.slug === slug)
    const source = (articlesEn as EngineeringSource[]).find((a) => a.slug === slug)!
    const fr = journalFr[position]!
    const lead = lang === 'en' ? (/<p>(.*?)<\/p>/.exec(source.body)?.[1] ?? '').replace(/<[^>]+>/g, '') : (fr.sections[0]?.text ?? '')
    meta = { title: note![lang].title, summary: lead, minutes: note![lang].minutes, category: note!.category, published: note!.published }
    // Article bodies are first-party HTML maintained in this repository.
    const html =
      lang === 'en'
        ? source.body
        : fr.sections.map((s) => `<h2>${escapeHtml(s.heading)}</h2><p>${escapeHtml(s.text)}</p>`).join('') +
          `<p>${escapeHtml(t.journal.frNote)}</p><h2>${escapeHtml(t.journal.furtherReading)}</h2>` +
          (source.body.split('<h2>Further reading</h2>').pop() ?? '')
    body = <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />
  }

  return (
    <>
      <Seo title={meta.title} description={meta.summary} />
      <GradientHero
        eyebrow={`${t.journal.eyebrow} / ${meta.category}`}
        title={meta.title}
        intro={analysis ? meta.summary : undefined}
        aside={
          <div className="ui-card post-cover">
            <WindowBar url={`zawatu.com/blog/${slug}`} />
            <img src={asset(`images/journal/${slug}.svg`)} alt="" width="400" height="200" decoding="async" />
          </div>
        }
      >
        <p className="byline byline--s">
          <FeatherIcon name="file-text" size={15} />
          <span>{t.common.editorial}</span>
          <span aria-hidden="true">·</span>
          <time dateTime={meta.published}>{formatDate(meta.published, lang)}</time>
          <span aria-hidden="true">·</span>
          <FeatherIcon name="clock" size={15} />
          <span>
            {meta.minutes} {t.common.minRead}
          </span>
        </p>
      </GradientHero>
      <section className="s-section s-section--white section--article">
        <Container narrow>
          <article className="article-body">{body}</article>
        </Container>
      </section>
      <section className="s-section" aria-labelledby="next-step-title">
        <Container>
          <div className="s-head-row">
            <SHead id="next-step-title" eyebrow={t.journal.nextEyebrow} title={t.journal.nextTitle} lead={t.journal.nextText} />
            <div className="actions">
              <Button to="contact/" variant="dark">
                {t.journal.nextContact}
              </Button>
              <Button to="zaf/case-study/" variant="secondary">
                {t.journal.nextStudy}
              </Button>
            </div>
          </div>
        </Container>
      </section>
    </>
  )
}

function escapeHtml(text: string) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}
