#!/usr/bin/env python3
"""Export SVG figures and French journal bodies from the Python generators.

The React site reads content/*.json directly. Figures and the French versions of
the three original engineering articles live inside the Python generators, so this
script serialises them to web/src/content/generated/. Re-run it after editing a
figure:  python3 web/scripts/export_content.py
"""
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'scripts'))

from zaf_context_figures import figure as context_figure  # noqa: E402
from zaf_outcome_figures import figure as outcome_figure  # noqa: E402
from zaf_capability_figures import figure as capability_figure  # noqa: E402
from zaf_library import graphic as library_graphic  # noqa: E402
from zaf_dossier import figure as dossier_figure, D as DOSSIER  # noqa: E402
from practice_content import diagram as practice_diagram  # noqa: E402
from architecture_site import FRART  # noqa: E402

OUT = ROOT / 'web/src/content/generated'
LANGS = ('en', 'fr')


def parse(fragment: str) -> dict:
    svg = re.search(r'<svg.*</svg>', fragment, re.S)
    caption = re.search(r'<figcaption>(.*?)</figcaption>', fragment, re.S)
    title = re.search(r'<title[^>]*>(.*?)</title>', fragment, re.S)
    if not svg:
        raise ValueError('figure without svg')
    return {
        'title': title.group(1) if title else '',
        'svg': svg.group(0),
        'caption': caption.group(1) if caption else '',
    }


def library(kind: str, lang: str) -> str:
    if kind in ('capability-map', 'value-handoffs'):
        return capability_figure(kind, lang)
    if kind in ('outcomes', 'service-value'):
        return outcome_figure(kind, lang)
    if kind in ('context', 'traceability'):
        return context_figure(kind, lang)
    return library_graphic(kind, lang)


figures: dict = {'library': {}, 'dossier': {}, 'practice': {}}
for kind in ('institution', 'handoff', 'context', 'traceability', 'outcomes',
             'service-value', 'capability-map', 'value-handoffs'):
    figures['library'][kind] = {lang: parse(library(kind, lang)) for lang in LANGS}

for chapter in DOSSIER['chapters']:
    for kind in re.findall(r'\{\{figure:([^}]+)\}\}', chapter['en']['body']):
        figures['dossier'][kind] = {
            lang: parse(dossier_figure(kind, lang, chapter['number'])) for lang in LANGS
        }

for kind in ('architecture', 'decision'):
    figures['practice'][kind] = {lang: parse(practice_diagram(kind, lang)) for lang in LANGS}

journal_fr = [
    {'title': title, 'cover': cover, 'sections': [{'heading': h, 'text': p} for h, p in parts]}
    for title, cover, parts in FRART
]

OUT.mkdir(parents=True, exist_ok=True)
for group, items in figures.items():
    (OUT / f'figures-{group}.json').write_text(json.dumps(items, ensure_ascii=False, separators=(',', ':')))
(OUT / 'journal-fr.json').write_text(json.dumps(journal_fr, ensure_ascii=False, indent=1) + '\n')
print('figures:', {k: len(v) for k, v in figures.items()}, '| journal-fr:', len(journal_fr))
