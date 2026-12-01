import { AnchorHeading } from '../../components/doc/AnchorHeading'
import { DocHero, DocLayout } from '../../components/doc/DocLayout'
import { Callout, DataTable, TextLink } from '../../components/ui'
import { useT } from '../../i18n/lang'
import { Seo } from '../../lib/head'

export default function ZafGovernance() {
  const t = useT()
  const g = t.governance
  const toc = [...g.headings.map((text, i) => ({ id: `rule-${i + 1}`, text })), { id: 'rule-7', text: g.nextTitle }]

  return (
    <>
      <Seo title={g.title} description={g.subtitle} />
      <DocHero crumbs={[{ to: 'zaf/', label: 'ZAF' }]} eyebrow={g.eyebrow} title={g.title} subtitle={g.subtitle} />
      <DocLayout toc={toc}>
        <div className="prose prose--doc">
          {g.headings.map((heading, i) => (
            <div key={heading}>
              <AnchorHeading id={`rule-${i + 1}`}>{heading}</AnchorHeading>
              <p>{g.paras[i]}</p>
              {i === 0 && <DataTable head={g.stateHeaders} rows={g.states} label={g.stateHeaders.join(' · ')} />}
              {i === 2 && <Callout>{g.ruleNote}</Callout>}
              {i === 5 && (
                <ul className="reference-list">
                  {g.references.map((r) => (
                    <li key={r.url}>
                      <TextLink href={r.url}>{r.name}</TextLink>
                      <p>{r.desc}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
          <AnchorHeading id="rule-7">{g.nextTitle}</AnchorHeading>
          <p>{g.nextText}</p>
        </div>
      </DocLayout>
    </>
  )
}
