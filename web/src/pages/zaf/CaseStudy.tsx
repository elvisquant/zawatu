import practice from '@content/practice.json'
import practiceFigures from '../../content/generated/figures-practice.json'
import { Blocks, blockHeadingId } from '../../components/blocks'
import { DocLayout } from '../../components/doc/DocLayout'
import { FeatherIcon } from '../../components/FeatherIcon'
import { GradientHero, SHead, WindowBar } from '../../components/stripe'
import { Button, Callout, Container, TextLink } from '../../components/ui'
import type { ContentBlock, FigureSet } from '../../content/types'
import { useLang, useT } from '../../i18n/lang'
import { asset } from '../../lib/assets'
import { Seo } from '../../lib/head'

export default function CaseStudy() {
  const t = useT()
  const lang = useLang()
  const c = t.caseStudy
  const content = practice.case[lang]
  const blocks = content.blocks as ContentBlock[]
  const toc = blocks.flatMap((b) => (b.type === 'h2' ? [{ id: blockHeadingId(b.text), text: b.text }] : []))

  return (
    <>
      <Seo title={content.title} description={content.summary} />
      <GradientHero eyebrow={c.eyebrow} title={content.title} intro={content.summary} aside={<CasePanel />}>
        <div className="actions">
          <Button href="#doc-article" variant="dark">
            {t.home.caseStudy.cta}
          </Button>
          <Button to="zaf/reference-study/" variant="ghost-dark">
            {t.zaf.openReference}
          </Button>
        </div>
      </GradientHero>
      <DocLayout toc={toc}>
        <Callout tone="info">
          {c.note} <TextLink to="zaf/">{c.noteLink}</TextLink>
        </Callout>
        <Blocks blocks={blocks} figures={practiceFigures as FigureSet} />
      </DocLayout>

      <section className="s-section s-section--white" aria-labelledby="apply-title">
        <Container>
          <div className="s-head-row">
            <SHead id="apply-title" eyebrow={t.review.eyebrow} title={c.applyTitle} lead={c.applyText} />
            <div className="actions">
              <Button to="contact/" variant="dark">
                {c.applyCta}
              </Button>
              <Button to="consultation/" variant="ghost-dark">
                {t.home.bento.reviewCta}
              </Button>
            </div>
          </div>
        </Container>
      </section>
    </>
  )
}

/** Hero visual: the worked example's shape, in the home page's dark case card style. */
function CasePanel() {
  const t = useT()
  const c = t.home.caseStudy
  return (
    <div className="ui-card ui-card--dark">
      <WindowBar url="zawatu.com/zaf/case-study" />
      <img className="case-panel__img" src={asset('images/case-study.svg')} alt="" width="480" height="220" decoding="async" />
      <div className="ui-card__body">
        <p className="case-panel__meta">
          <FeatherIcon name="layers" size={15} />
          {c.asideMeta}
        </p>
        <p className="case-panel__note">{c.asideNote}</p>
      </div>
    </div>
  )
}
