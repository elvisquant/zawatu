import { useParams } from 'react-router'
import zafDossier from '@content/zaf_dossier.json'
import dossierFigures from '../../content/generated/figures-dossier.json'
import { DocHero, DocLayout, DocNav, Pager } from '../../components/doc/DocLayout'
import { ZafBody } from '../../components/doc/ZafBody'
import { TextLink } from '../../components/ui'
import type { FigureSet, Localized } from '../../content/types'
import { pad2 } from '../../content/zaf'
import { useLang, useT } from '../../i18n/lang'
import { Seo } from '../../lib/head'
import { headingsOf, parseZaf } from '../../lib/zafMarkdown'
import NotFound from '../NotFound'

type Chapter = { number: number; slug: string } & Localized<{ title: string; body: string }>
const CHAPTERS = (zafDossier as unknown as { chapters: Chapter[] }).chapters

export default function DossierChapter() {
  const t = useT()
  const lang = useLang()
  const d = t.dossier
  const { chapter: slug } = useParams()
  const index = CHAPTERS.findIndex((c) => c.slug === slug)
  const chapter = CHAPTERS[index]
  if (!chapter) return <NotFound />

  const nodes = parseZaf(chapter[lang].body)
  const prev = CHAPTERS[index - 1]
  const next = CHAPTERS[index + 1]
  const path = (c: Chapter) => `zaf/documentation/${c.slug}/`

  return (
    <>
      <Seo title={chapter[lang].title} description={d.intro} />
      <DocHero
        crumbs={[
          { to: 'zaf/', label: 'ZAF' },
          { to: 'zaf/reference-study/', label: t.nav.zafMenu.items[3]!.title },
        ]}
        eyebrow={d.chapterEyebrow(pad2(chapter.number))}
        title={chapter[lang].title}
        subtitle={d.scope}
      />
      <DocLayout
        toc={headingsOf(nodes)}
        nav={
          <DocNav
            label={d.nav}
            home={{ to: 'zaf/reference-study/', label: d.contents }}
            items={CHAPTERS.map((c) => ({ key: c.slug, number: pad2(c.number), title: c[lang].title, to: path(c), current: c === chapter }))}
          />
        }
      >
        <ZafBody nodes={nodes} figures={dossierFigures as FigureSet} />
        <Pager
          prev={prev && { to: path(prev), label: d.previous, title: `${pad2(prev.number)} · ${prev[lang].title}` }}
          next={next && { to: path(next), label: d.next, title: `${pad2(next.number)} · ${next[lang].title}` }}
          extra={<TextLink to="zaf/reference-study/">{d.contents}</TextLink>}
        />
      </DocLayout>
    </>
  )
}
