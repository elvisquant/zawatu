import { DocHero } from '../../components/doc/DocLayout'
import { Container, TextLink } from '../../components/ui'
import { useT } from '../../i18n/lang'
import { Seo } from '../../lib/head'

export default function ZafChangelog() {
  const t = useT()
  const c = t.changelog
  return (
    <>
      <Seo title={c.title} description={c.subtitle} />
      <DocHero crumbs={[{ to: 'zaf/', label: 'ZAF' }]} eyebrow={c.eyebrow} title={c.title} subtitle={c.subtitle} />
      <section className="s-section">
        <Container>
          <ol className="changelog">
            {c.entries.map((entry, i) => (
              <li key={entry.version} className="changelog__entry">
                <div className="changelog__marker" aria-hidden="true" />
                <div className="changelog__head">
                  <span className={i === 0 ? 'changelog__version is-latest' : 'changelog__version'}>{entry.version}</span>
                  <time className="changelog__date">{entry.date}</time>
                </div>
                <p>{entry.text}</p>
              </li>
            ))}
          </ol>
          <p className="link-stack link-stack--row">
            <TextLink to="zaf/">{t.zaf.backToLibrary}</TextLink>
            <TextLink to="zaf/governance/">{t.zaf.publicationRules}</TextLink>
          </p>
        </Container>
      </section>
    </>
  )
}
