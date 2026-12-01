import { useRef, useState, type KeyboardEvent } from 'react'
import { caseStudy } from 'virtual:content-index'
import { useLang, useT } from '../../i18n/lang'
import { TextLink, cx, plain } from '../ui'

/**
 * The nine ZAF stages as an interactive walkthrough. Each panel previews the
 * matching stage of the worked (fictional) case study and links into it.
 */
export function MethodExplorer() {
  const t = useT()
  const lang = useLang()
  const stages = caseStudy[lang].stages
  const [index, setIndex] = useState(0)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const stage = stages[index]

  const select = (next: number) => {
    const clamped = (next + stages.length) % stages.length
    setIndex(clamped)
    tabs.current[clamped]?.focus()
  }

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const keys: Record<string, number> = { ArrowDown: index + 1, ArrowRight: index + 1, ArrowUp: index - 1, ArrowLeft: index - 1, Home: 0, End: stages.length - 1 }
    if (e.key in keys) {
      e.preventDefault()
      select(keys[e.key]!)
    }
  }

  if (!stage) return null
  const name = (i: number) => t.zaf.stageNames[i] ?? stages[i]?.heading

  return (
    <div className="method">
      <div className="method__rail" role="tablist" aria-orientation="vertical" aria-label={plain(t.zaf.methodTitle)}>
        {stages.map((s, i) => (
          <button
            key={s.number}
            ref={(el) => {
              tabs.current[i] = el
            }}
            type="button"
            role="tab"
            id={`stage-tab-${s.number}`}
            aria-selected={i === index}
            aria-controls="stage-panel"
            tabIndex={i === index ? 0 : -1}
            className={cx('method__tab', i === index && 'is-active', i < index && 'is-done')}
            onClick={() => setIndex(i)}
            onKeyDown={onKeyDown}
          >
            <span className="method__num">{s.number}</span>
            <span className="method__name">{name(i)}</span>
          </button>
        ))}
      </div>
      <div className="method__panel" role="tabpanel" id="stage-panel" aria-labelledby={`stage-tab-${stage.number}`}>
        <div className="method__meter" aria-hidden="true">
          <span style={{ width: `${((index + 1) / stages.length) * 100}%` }} />
        </div>
        <p className="method__eyebrow">
          {t.zaf.stage} {stage.number} / {String(stages.length).padStart(2, '0')}
        </p>
        <h3 className="method__heading">{stage.heading}</h3>
        <StagePreview preview={stage.preview} />
        <div className="method__footer">
          <TextLink to={`zaf/case-study/#stage-${stage.number}`}>{t.zaf.openStage}</TextLink>
          <span className="method__nav">
            <button type="button" onClick={() => setIndex((index - 1 + stages.length) % stages.length)} aria-label={t.zaf.previous}>
              ←
            </button>
            <button type="button" onClick={() => setIndex((index + 1) % stages.length)} aria-label={t.zaf.next}>
              →
            </button>
          </span>
        </div>
      </div>
    </div>
  )
}

function StagePreview({ preview }: { preview: (typeof caseStudy)['en']['stages'][number]['preview'] }) {
  if (!preview) return null
  switch (preview.type) {
    case 'p':
      return <p className="method__text">{preview.text}</p>
    case 'list':
      return (
        <ul className="method__list">
          {preview.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )
    case 'table':
      return (
        <dl className="method__table">
          {preview.rows.map((row) => (
            <div key={row[0]}>
              <dt>{row[0]}</dt>
              <dd>{row[1]}</dd>
            </div>
          ))}
        </dl>
      )
  }
}
