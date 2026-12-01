import type { ServiceIcon } from '../i18n/strings'

/** Small product-style illustrations for the bento cards (sage palette). */
export function BentoArt({ kind }: { kind: ServiceIcon }) {
  switch (kind) {
    case 'system':
      return (
        <svg className="bento-art" viewBox="0 0 280 120" aria-hidden="true" focusable="false">
          <g className="bento-art__lines">
            <path d="M70 34h70M140 34h70M140 34v52" />
          </g>
          <rect className="bento-art__node" x="16" y="18" width="62" height="32" rx="6" />
          <rect className="bento-art__node bento-art__node--accent" x="110" y="18" width="62" height="32" rx="6" />
          <rect className="bento-art__node" x="204" y="18" width="62" height="32" rx="6" />
          <rect className="bento-art__node bento-art__node--dark" x="110" y="74" width="62" height="32" rx="6" />
          <g className="bento-art__label">
            <rect x="26" y="30" width="30" height="5" rx="2.5" />
            <rect x="120" y="30" width="38" height="5" rx="2.5" />
            <rect x="214" y="30" width="26" height="5" rx="2.5" />
          </g>
          <rect className="bento-art__label--light" x="120" y="86" width="34" height="5" rx="2.5" />
        </svg>
      )
    case 'data':
      return (
        <svg className="bento-art" viewBox="0 0 280 120" aria-hidden="true" focusable="false">
          {[48, 72, 40, 88, 64, 96, 78].map((h, i) => (
            <rect key={i} className={i === 5 ? 'bento-art__bar bento-art__bar--accent' : 'bento-art__bar'} x={22 + i * 36} y={108 - h} width="22" height={h} rx="4" />
          ))}
          <path className="bento-art__trend" d="M33 62 69 46l36 22 36-36 36 18 36-26 36 14" />
        </svg>
      )
    case 'software':
      return (
        <svg className="bento-art" viewBox="0 0 280 120" aria-hidden="true" focusable="false">
          <rect className="bento-art__panel" x="14" y="10" width="252" height="100" rx="8" />
          {[
            [34, 30, 46, 'k'],
            [86, 30, 70, ''],
            [48, 48, 58, 's'],
            [112, 48, 88, ''],
            [48, 66, 40, 'k'],
            [94, 66, 104, ''],
            [34, 84, 26, 'k'],
          ].map(([x, y, w, tone], i) => (
            <rect key={i} className={tone === 'k' ? 'bento-art__code bento-art__code--key' : tone === 's' ? 'bento-art__code bento-art__code--str' : 'bento-art__code'} x={x} y={y} width={w} height="7" rx="3.5" />
          ))}
        </svg>
      )
    case 'platform':
      return (
        <svg className="bento-art" viewBox="0 0 280 120" aria-hidden="true" focusable="false">
          <path className="bento-art__rail" d="M30 60h220" />
          {[30, 85, 140, 195, 250].map((x, i) => (
            <g key={x}>
              <circle className={i < 4 ? 'bento-art__step is-done' : 'bento-art__step'} cx={x} cy="60" r="11" />
              {i < 4 && <path className="bento-art__tick" d={`M${x - 4.5} 60.5l3 3 6-6.5`} />}
              <rect className="bento-art__label" x={x - 16} y="84" width="32" height="5" rx="2.5" />
            </g>
          ))}
        </svg>
      )
  }
}
