import { useParams } from 'react-router'
import zafLibrary from '@content/zaf_library.json'
import libraryFigures from '../../content/generated/figures-library.json'
import { DocHero, DocLayout, DocNav, Pager } from '../../components/doc/DocLayout'
import { ZafBody } from '../../components/doc/ZafBody'
import { StatusBadge, TextLink } from '../../components/ui'
import type { FigureSet, Localized } from '../../content/types'
import { bookPath, drafted, findBook, isReadable, pad2, sectionPath } from '../../content/zaf'
import { formatDate, useLang, useT } from '../../i18n/lang'
import { Seo } from '../../lib/head'
import { headingsOf, parseZaf } from '../../lib/zafMarkdown'
import NotFound from '../NotFound'

interface SectionDoc {
  version: string
  status: string
  author: string
  review: string
  date?: string
  body: Localized<string>
}

const LIB = zafLibrary as unknown as { date: string; firstSection: SectionDoc; draftSections: Record<string, SectionDoc> }

/** Reading references published with specific sections. */
const SECTION_REFERENCES: Record<string, { name: string; url: string }[]> = {
  'ZAF-I-04': [
    { name: 'OMG · Business Architecture Overview', url: 'https://www.omg.org/bawg/business_architecture_overview.htm' },
    { name: 'TM Forum · Value Stream Framework', url: 'https://www.tmforum.org/oda/business-architecture/value-stream-framework/' },
  ],
}

export default function ZafSection() {
  const t = useT()
  const lang = useLang()
  const z = t.zaf
  const params = useParams()
  const book = findBook(params.book)
  const section = book?.sections.find((s) => s.slug === params.section && isReadable(s))
  if (!book || !section) return <NotFound />

  const doc = section.number === 1 ? LIB.firstSection : LIB.draftSections[section.id]
  if (!doc) return <NotFound />
  const meta = drafted[section.id]!
  const nodes = parseZaf(doc.body[lang])
  const readable = book.sections.filter(isReadable)
  const position = readable.indexOf(section)
  const prev = readable[position - 1]
  const next = readable[position + 1]
  const references = SECTION_REFERENCES[section.id]
  const n = pad2(section.number)

  return (
    <>
      <Seo title={section.title[lang]} description={`${section.id} · ${z.readerSubtitle}`} />
      <DocHero
        crumbs={[
          { to: 'zaf/', label: 'ZAF' },
          { to: bookPath(book), label: `${z.book} ${book.roman}` },
        ]}
        eyebrow={z.readerEyebrow(n)}
        title={section.title[lang]}
        subtitle={z.readerSubtitle}
        meta={
          <>
            <code>{section.id}</code>
            <span>v{doc.version}</span>
            <StatusBadge status={section.status} />
            <span>{formatDate(doc.date ?? LIB.date, lang)}</span>
            <span>{doc.author} · Zawatu</span>
            <span>
              {meta.minutes[lang]} {t.common.minRead}
            </span>
          </>
        }
      />
      <DocLayout
        toc={headingsOf(nodes)}
        nav={
          <DocNav
            label={z.bookNav}
            home={{ to: bookPath(book), label: z.bookContents }}
            items={book.sections.map((s) => ({
              key: s.id,
              number: pad2(s.number),
              title: s.title[lang],
              to: sectionPath(book, s),
              current: s === section,
              muted: !isReadable(s),
            }))}
          />
        }
      >
        <ZafBody nodes={nodes} figures={libraryFigures as FigureSet} />
        {references && (
          <div className="references">
            <h3>{z.readingReferences}</h3>
            <ul>
              {references.map((r) => (
                <li key={r.url}>
                  <TextLink href={r.url}>{r.name}</TextLink>
                </li>
              ))}
            </ul>
          </div>
        )}
        <Pager
          prev={prev && { to: sectionPath(book, prev), label: z.previous, title: `${pad2(prev.number)} · ${prev.title[lang]}` }}
          next={next && { to: sectionPath(book, next), label: z.next, title: `${pad2(next.number)} · ${next.title[lang]}` }}
          extra={
            <>
              <TextLink to={bookPath(book)}>{z.bookContents}</TextLink>
              <TextLink to="zaf/governance/">{z.reviewRules}</TextLink>
            </>
          }
        />
      </DocLayout>
    </>
  )
}
