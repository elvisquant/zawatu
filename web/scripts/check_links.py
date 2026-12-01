"""Check the built site before it is published.

Every internal link and #anchor in dist/ must resolve, and every page (except
redirect stubs) needs exactly one <title>, canonical link and meta description.
Exits with status 1 when anything is wrong, so CI stops the deploy.

Usage: python3 scripts/check_links.py [dist]   (honours SITE_BASE_PATH)
"""
import os
import sys
from html.parser import HTMLParser
from pathlib import Path

dist = Path(sys.argv[1] if len(sys.argv) > 1 else 'dist')
base = os.environ.get('SITE_BASE_PATH', '').rstrip('/')


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links, self.ids = [], set()
        self.title = self.canonical = self.description = 0
        self.in_head = True

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if 'id' in a:
            self.ids.add(a['id'])
        if tag == 'a' and a.get('href'):
            self.links.append(a['href'])
        if tag == 'link' and a.get('rel') == 'canonical':
            self.canonical += 1
        if tag == 'meta' and a.get('name') == 'description':
            self.description += 1
        if tag == 'title' and self.in_head:
            self.title += 1
        if tag == 'body':
            self.in_head = False


pages, sources = {}, {}
for file in dist.rglob('*.html'):
    text = file.read_text(encoding='utf-8')
    page = Page()
    page.feed(text)
    pages[file], sources[file] = page, text


def resolve(path):
    path = path.split('?')[0]
    if base and path.startswith(base + '/'):
        path = path[len(base):]
    target = dist / path.lstrip('/')
    if path.endswith('/'):
        target = target / 'index.html'
    return target if target.exists() else None


errors, checked = [], 0
for file, page in pages.items():
    rel = file.relative_to(dist)
    text = sources[file]
    redirect = 'http-equiv="refresh"' in text
    if not redirect and (page.title, page.canonical, page.description) != (1, 1, 1):
        errors.append(f'{rel}: title={page.title} canonical={page.canonical} description={page.description}')
    if 'page-loading' in text:
        errors.append(f'{rel}: contains the loading fallback instead of prerendered content')
    for href in page.links:
        if href.startswith(('http:', 'https:', 'mailto:', 'tel:')):
            continue
        checked += 1
        path, _, fragment = href.partition('#')
        target = file if path == '' else resolve(path)
        if target is None:
            errors.append(f'{rel}: broken link {href}')
        elif fragment and target in pages and fragment not in pages[target].ids:
            errors.append(f'{rel}: missing anchor {href}')

print(f'{len(pages)} HTML files, {checked} internal links checked')
if errors:
    print('\n'.join(sorted(set(errors))))
    sys.exit(1)
print('No errors')
