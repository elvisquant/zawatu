"""Generates the site's vector illustrations (brand palette) into web/public/images/."""
from pathlib import Path
OUT = Path(__file__).resolve().parents[1] / 'public' / 'images'

TONES = {
    'dark': ('#1a1a18', '#34402c', '#627254', 'rgba(255,255,255,0.06)'),
    'sage': ('#627254', '#8ea869', '#a9c47f', 'rgba(255,255,255,0.10)'),
    'warm': ('#ffb27a', '#f3cfa6', '#e9efd9', 'rgba(26,26,24,0.06)'),
}
LIME, ORANGE, SAGE, ACCENT, DARK = '#b7c69d', '#ffb27a', '#76885b', '#627254', '#1a1a18'

def head(w, h, tone, title):
    a, b, c, grid = TONES[tone]
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" role="img" aria-label="{title}">
<title>{title}</title>
<defs>
<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{a}"/><stop offset="0.6" stop-color="{b}"/><stop offset="1" stop-color="{c}"/></linearGradient>
<radialGradient id="glow" cx="0.85" cy="0.1" r="0.7"><stop offset="0" stop-color="#ffffff" stop-opacity="0.28"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>
<pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="{grid}" stroke-width="1"/></pattern>
<filter id="sh" x="-30%" y="-30%" width="160%" height="180%"><feDropShadow dx="0" dy="8" stdDeviation="9" flood-color="#000" flood-opacity="0.22"/></filter>
<marker id="ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 10 5 0 10z" fill="{LIME if tone != 'warm' else ACCENT}"/></marker>
</defs>
<rect width="{w}" height="{h}" fill="url(#bg)"/>
<rect width="{w}" height="{h}" fill="url(#grid)"/>
<rect width="{w}" height="{h}" fill="url(#glow)"/>
'''

def card(x, y, w, h, r=10, fill='#ffffff', extra=''):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" filter="url(#sh)" {extra}/>'

def bar(x, y, w, h=6, fill='#e3e6dc'):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{h/2}" fill="{fill}"/>'

def tick(cx, cy, r=7, fill=SAGE, stroke='#ffffff'):
    return (f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{fill}"/>'
            f'<path d="M{cx-r*0.45} {cy+r*0.02}l{r*0.32} {r*0.32} {r*0.62}-{r*0.66}" fill="none" stroke="{stroke}" stroke-width="{max(1.6, r*0.26)}" stroke-linecap="round" stroke-linejoin="round"/>')

def save(name, svg):
    p = OUT / name
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(svg + '</svg>\n')

W, H = 400, 200

# 1. Approval as a state transition, with a retry loop and a version tag
s = head(W, H, 'dark', 'Approval state transition with idempotent retry')
s += f'<path d="M226 64h22M300 64h22" stroke="{LIME}" stroke-width="2" marker-end="url(#ar)"/>'
s += card(170, 44, 56, 40) + bar(180, 58, 30, 6, '#d9ded0') + bar(180, 70, 20, 5, '#e8ebe2')
s += card(248, 44, 52, 40) + bar(257, 58, 30, 6, '#d9ded0') + bar(257, 70, 18, 5, '#e8ebe2')
s += card(322, 44, 60, 40, 10, LIME) + bar(332, 58, 30, 6, ACCENT) + tick(366, 70, 7, ACCENT)
s += f'<path d="M262 44c0-22 26-22 26 0" fill="none" stroke="{ORANGE}" stroke-width="2" stroke-dasharray="4 3" marker-end="url(#ar)"/>'
s += f'<rect x="282" y="12" width="40" height="18" rx="9" fill="{ORANGE}"/><text x="302" y="25" text-anchor="middle" font-family="monospace" font-size="10" font-weight="700" fill="{DARK}">×2</text>'
s += card(300, 104, 82, 30, 8) + f'<text x="314" y="123" font-family="monospace" font-size="11" font-weight="700" fill="{ACCENT}">v3</text>' + bar(336, 116, 34, 6, '#d9ded0')
save('journal/approval-integrity-under-retries.svg', s)

# 2. Reporting contract before the dashboard
s = head(W, H, 'sage', 'Dashboard with an agreed reporting contract')
s += card(176, 20, 150, 104, 10)
for i, hgt in enumerate([26, 40, 30, 52, 44, 62]):
    s += f'<rect x="{192 + i * 20}" y="{108 - hgt}" width="12" height="{hgt}" rx="3" fill="{SAGE if i == 5 else "#dfe5d2"}"/>'
s += f'<path d="M198 78 218 66l20 10 20-22 20 8 20-20" fill="none" stroke="{ORANGE}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'
s += bar(192, 32, 60, 6, '#d9ded0')
s += card(286, 74, 100, 96, 10)
s += bar(298, 88, 52, 6, ACCENT)
for i in range(3):
    s += tick(304, 110 + i * 18, 6, SAGE) + bar(316, 107 + i * 18, 56 - i * 10, 6, '#e3e6dc')
save('journal/reporting-contract-before-dashboard.svg', s)

# 3. Platform readiness before orchestration
s = head(W, H, 'warm', 'Server stack with a readiness checklist')
for i in range(3):
    y = 24 + i * 34
    s += card(186, y, 112, 26, 7)
    s += f'<circle cx="200" cy="{y + 13}" r="4" fill="{SAGE if i < 2 else ORANGE}"/>' + bar(212, y + 10, 50, 6, '#e3e6dc') + bar(270, y + 10, 16, 6, '#eef0ea')
s += card(306, 40, 80, 104, 10)
s += bar(318, 54, 40, 6, ACCENT)
for i in range(4):
    done = i < 3
    s += (tick(324, 76 + i * 18, 6, SAGE) if done else f'<circle cx="324" cy="{76 + i * 18}" r="6" fill="none" stroke="#cfd6c2" stroke-width="1.6"/>') + bar(336, 73 + i * 18, 36, 6, '#e3e6dc')
save('journal/platform-readiness-before-orchestration.svg', s)

# 4. Requirements before the technology stack
s = head(W, H, 'dark', 'Requirement scenarios drafted before choosing technology')
s += f'<g opacity="0.55">' + ''.join(f'<rect x="318" y="{30 + i * 22}" width="64" height="16" rx="4" fill="none" stroke="{LIME}" stroke-dasharray="3 3"/>' for i in range(4)) + '</g>'
s += card(176, 22, 128, 126, 10)
s += bar(190, 36, 56, 7, ACCENT)
for i in range(4):
    y = 58 + i * 21
    s += f'<rect x="190" y="{y}" width="16" height="14" rx="3" fill="{LIME if i == 0 else "#eef0ea"}"/><text x="198" y="{y + 10.5}" text-anchor="middle" font-family="monospace" font-size="8" font-weight="700" fill="{ACCENT}">{i + 1}</text>'
    s += bar(212, y + 4, 76 - i * 8, 6, '#e3e6dc')
s += f'<path d="M304 85h10" stroke="{LIME}" stroke-width="2" marker-end="url(#ar)"/>'
save('journal/requirements-before-stack.svg', s)

# 5. From operational records to reporting people can trust
s = head(W, H, 'sage', 'Operational data flowing to a reconciled report')
s += f'<ellipse cx="196" cy="44" rx="22" ry="8" fill="#ffffff" filter="url(#sh)"/><path d="M174 44v38c0 4.4 9.8 8 22 8s22-3.6 22-8V44" fill="#ffffff"/><ellipse cx="196" cy="44" rx="22" ry="8" fill="#eef0ea"/>'
s += bar(184, 62, 24, 5, '#dfe5d2') + bar(184, 72, 18, 5, '#dfe5d2')
s += f'<path d="M222 66h26M316 66h22" stroke="#ffffff" stroke-width="2" marker-end="url(#ar)"/>'
s += card(250, 46, 64, 40, 9, DARK) + ''.join(f'<circle cx="{264 + i * 12}" cy="66" r="3.5" fill="{LIME if i < 3 else ORANGE}"/>' for i in range(4))
s += card(340, 34, 48, 104, 9) + bar(348, 46, 30, 6, ACCENT) + ''.join(bar(348, 62 + i * 14, 32 - (i % 2) * 8, 5, '#e3e6dc') for i in range(4)) + tick(364, 124, 7, SAGE)
save('journal/reliable-operational-data.svg', s)

# 6. A dependable deployment process
s = head(W, H, 'warm', 'Release pipeline from commit to verified deployment with rollback')
s += f'<path d="M176 70h204" stroke="{ACCENT}" stroke-opacity="0.35" stroke-width="3" stroke-linecap="round"/>'
for i, x in enumerate([186, 212, 238]):
    s += f'<circle cx="{x}" cy="70" r="7" fill="#ffffff" stroke="{ACCENT}" stroke-width="2"/>'
s += card(262, 50, 54, 40, 9) + bar(272, 64, 30, 6, '#d9ded0') + bar(272, 75, 20, 5, '#eef0ea')
s += card(330, 50, 54, 40, 9, SAGE) + tick(357, 70, 9, '#ffffff', SAGE)
s += f'<path d="M356 96c0 26-46 30-70 4" fill="none" stroke="{DARK}" stroke-width="1.8" stroke-dasharray="4 3" marker-end="url(#ar)"/>'
s += card(176, 108, 90, 28, 8) + bar(188, 119, 54, 6, '#e3e6dc')
save('journal/dependable-deployment-process.svg', s)

# 7. Worked example: fragmented approvals → accountable platform (transparent background, for the dark card)
w, h = 480, 220
s = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" role="img" aria-label="Scattered approval records consolidated into one accountable workflow">
<title>Scattered approval records consolidated into one accountable workflow</title>
<defs>
<filter id="sh" x="-30%" y="-30%" width="160%" height="180%"><feDropShadow dx="0" dy="10" stdDeviation="10" flood-color="#000" flood-opacity="0.45"/></filter>
<marker id="ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 10 5 0 10z" fill="{LIME}"/></marker>
</defs>
'''
docs = [(18, 40, -9, '#ffffff'), (70, 26, 6, '#f3f3ee'), (40, 104, 4, '#ffffff'), (104, 96, -6, '#f3f3ee')]
for x, y, rot, fill in docs:
    s += f'<g transform="rotate({rot} {x + 38} {y + 28})">{card(x, y, 76, 56, 7, fill)}{bar(x + 10, y + 12, 40, 5, "#d9ded0")}{bar(x + 10, y + 24, 52, 4, "#e8ebe2")}{bar(x + 10, y + 34, 30, 4, "#e8ebe2")}<rect x="{x + 52}" y="{y + 40}" width="14" height="8" rx="2" fill="{ORANGE}"/></g>'
s += f'<path d="M196 110h40" stroke="{LIME}" stroke-width="2.2" marker-end="url(#ar)"/>'
for i, y in enumerate([40, 92, 144]):
    accent = i == 2
    s += card(250, y, 200, 40, 9, LIME if accent else '#ffffff') + f'<circle cx="270" cy="{y + 20}" r="8" fill="{ACCENT if accent else "#eef0ea"}"/>'
    s += bar(286, y + 13, 90, 6, ACCENT if accent else '#d9ded0') + bar(286, y + 24, 60, 4, '#ffffff' if accent else '#e8ebe2')
    s += tick(428, y + 20, 8, ACCENT if accent else SAGE)
    if i < 2:
        s += f'<path d="M270 {y + 40}v12" stroke="{LIME}" stroke-width="2" marker-end="url(#ar)"/>'
save('case-study.svg', s)
print('generated', len(list(OUT.rglob('*.svg'))), 'illustrations')
