#!/usr/bin/env node
/**
 * Prerenders every route (English and French) into dist/ as static HTML so the
 * site works on GitHub Pages, is indexable, and hydrates into the React app.
 * Also writes 404.html, redirect pages for retired URLs, sitemap.xml and robots.txt.
 */
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const ssrEntry = join(root, '.ssr', 'entry-server.js')
const base = (process.env.SITE_BASE_PATH ?? '').replace(/\/+$/, '')
const site = JSON.parse(await readFile(join(root, '..', 'content', 'site.json'), 'utf8'))
const origin = (process.env.SITE_URL || site.url).replace(/\/+$/, '')

const { render, routePaths, zmsPaths } = await import(pathToFileURL(ssrEntry).href)
const template = await readFile(join(dist, 'index.html'), 'utf8')

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const fullTitle = (t) => (/\bZawatu\b/.test(t) ? t : `${t} — Zawatu`)
const langOf = (path) => (/^\/fr(\/|$)/.test(path) ? 'fr' : 'en')
const pageOf = (path) => path.replace(/^\/fr(?=\/|$)/, '') || '/'
const absolute = (path) => origin + base + path

function headTags(path, head) {
  const lang = langOf(path)
  const page = pageOf(path)
  const title = fullTitle(head.title)
  const tags = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(head.description)}">`,
    `<link rel="canonical" href="${esc(absolute(path))}">`,
  ]
  if (head.noindex) tags.push('<meta name="robots" content="noindex,follow">')
  else
    tags.push(
      `<link rel="alternate" hreflang="en" href="${esc(absolute(page))}">`,
      `<link rel="alternate" hreflang="fr" href="${esc(absolute('/fr' + page))}">`,
      `<link rel="alternate" hreflang="x-default" href="${esc(absolute(page))}">`,
    )
  tags.push(
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(head.description)}">`,
    `<meta property="og:url" content="${esc(absolute(path))}">`,
    `<meta property="og:locale" content="${lang === 'fr' ? 'fr_FR' : 'en_GB'}">`,
    `<meta property="og:image" content="${esc(absolute(lang === 'fr' ? '/og-image-fr.png' : '/og-image.png'))}">`,
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    `<meta property="og:image:alt" content="${esc(title)}">`,
    '<meta name="twitter:card" content="summary_large_image">',
  )
  if (page === '/') {
    const schema = {
      '@context': 'https://schema.org',
      '@type': 'ProfessionalService',
      name: 'Zawatu',
      url: absolute(lang === 'fr' ? '/fr/' : '/'),
      email: site.email,
      telephone: site.whatsapp,
      description: head.description,
      address: { '@type': 'PostalAddress', streetAddress: site.address, addressCountry: 'BI' },
      founder: { '@type': 'Person', name: 'Elvis Ndayishimiye', sameAs: [site.technical_linkedin] },
      knowsAbout: ['Systems architecture', 'Data engineering', 'Software engineering', 'Platform engineering'],
    }
    tags.push(`<script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>`)
  }
  return tags.join('\n    ')
}

function documentFor(path, html, head) {
  if (html.includes('page-loading')) throw new Error(`${path}: page rendered its loading fallback`)
  if (!head) throw new Error(`${path}: page did not declare <Seo>`)
  return template
    .replace('<html lang="en">', `<html lang="${langOf(path)}">`)
    .replace(/<title>[^<]*<\/title>\s*/, '')
    .replace('<!--app-head-->', headTags(path, head))
    .replace('<!--app-html-->', html)
}

async function write(relative, contents) {
  const file = join(dist, relative)
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, contents)
}

const routes = routePaths()
let count = 0
for (const path of routes) {
  const { html, head } = await render(base + path, base)
  await write(join(path, 'index.html'), documentFor(path, html, head))
  count++
}

// GitHub Pages serves /404.html for unknown paths.
{
  // Served at any unknown URL, so it renders fresh in the browser instead of hydrating.
  const { html, head } = await render(base + '/__not-found__/', base)
  const page = documentFor('/404/', html, { ...head, noindex: true })
    .replace('<div id="root">', '<div id="root" data-client-render="true">')
    .replace(/href="[^"]*__not-found__\/"/g, `href="${esc(base + '/fr/')}"`)
  await write('404.html', page)
}

// ZMS (admin): client-only shells so /zms/login/ and the other screens load directly.
// They are never indexed and are left out of the sitemap.
const zms = zmsPaths()
for (const path of zms) {
  const page = template
    .replace(/<title>[^<]*<\/title>\s*/, '')
    .replace(
      '<!--app-head-->',
      [
        '<title>ZMS — Zawatu</title>',
        '<meta name="description" content="Zawatu Management System.">',
        `<link rel="canonical" href="${esc(absolute('/zms/login/'))}">`,
        '<meta name="robots" content="noindex,nofollow">',
      ].join('\n    '),
    )
    .replace('<!--app-html-->', '')
    .replace('<div id="root">', '<div id="root" data-client-render="true">')
  await write(join(path, 'index.html'), page)
}

// Retired URLs from earlier editions keep working through redirect pages.
const engineering = new Set(['requirements-before-stack', 'reliable-operational-data', 'dependable-deployment-process'])
const articles = JSON.parse(await readFile(join(root, '..', 'content', 'articles_en.json'), 'utf8'))
const retiredBlog = articles.filter((a) => !engineering.has(a.slug)).map((a) => `blog/${a.slug}/`)
const shared = {
  'campaigns/': 'services/',
  'partnerships/': 'services/',
  'services/brand-content/': 'services/',
  'services/campaigns-activations/': 'services/',
  'services/public-relations/': 'services/',
  'services/commercial-partnerships/': 'services/',
  'blog/business-growth/': 'blog/',
  'blog/engineering-systems/': 'blog/',
  'consulting/': 'consultation/',
  'consulting/technical/': 'about/',
  'zaf/documentation/complete/': 'zaf/reference-study/',
  ...Object.fromEntries(retiredBlog.map((p) => [p, 'blog/'])),
}
const frenchOnly = {
  'campagnes/': 'services/',
  'partenariats/': 'services/',
  'agence/': 'about/',
  'conseil/': 'consultation/',
  'conseil/elvis/': 'about/',
  'journal/': 'blog/',
  'journal/systemes/': 'blog/',
  'transparence/': 'transparency/',
  ...Object.fromEntries(
    ['choisir-un-fournisseur', 'clarifier-votre-promesse', 'mesurer-une-campagne', 'promotion-cadeau-utile', 'raconter-une-marque', 'rencontre-commerciale'].map((s) => [`journal/${s}/`, 'blog/']),
  ),
  ...Object.fromEntries(
    ['campagnes-activations', 'marque-contenu', 'partenariats-commerciaux', 'relations-publiques'].map((s) => [`services/${s}/`, 'services/']),
  ),
}
const redirects = [
  ...Object.entries(shared).flatMap(([from, to]) => [
    [`/${from}`, `/${to}`],
    [`/fr/${from}`, `/fr/${to}`],
  ]),
  ...Object.entries(frenchOnly).map(([from, to]) => [`/fr/${from}`, `/fr/${to}`]),
]
const known = new Set([...routes, ...zms])
for (const [from, to] of redirects) {
  if (known.has(from)) throw new Error(`Redirect would overwrite a live page: ${from}`)
  const target = esc(base + to)
  await write(
    join(from, 'index.html'),
    `<!doctype html><html lang="${langOf(from)}"><head><meta charset="utf-8"><title>Zawatu</title><meta name="robots" content="noindex,follow"><link rel="canonical" href="${esc(absolute(to))}"><meta http-equiv="refresh" content="0;url=${target}"></head><body><p><a href="${target}">${langOf(from) === 'fr' ? 'Cette page a été déplacée.' : 'This page has moved.'}</a></p></body></html>\n`,
  )
}

const urls = routes.map((p) => `<url><loc>${esc(absolute(p))}</loc></url>`).join('')
await write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>\n`)
await write('robots.txt', `User-agent: *\nAllow: /\nDisallow: /zms/\nSitemap: ${absolute('/sitemap.xml')}\n`)
await write('.nojekyll', '')
await rm(join(root, '.ssr'), { recursive: true, force: true })

console.log(`Prerendered ${count} pages, ${zms.length} ZMS shells, 404.html and ${redirects.length} redirects into dist/ (base "${base || '/'}", origin ${origin}).`)
