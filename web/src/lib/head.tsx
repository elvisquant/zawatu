import { createContext, useContext, useEffect } from 'react'
import { useLocation } from 'react-router'
import { SITE } from '../content/site'
import { useLang } from '../i18n/lang'

export interface HeadData {
  title: string
  description: string
  noindex?: boolean
}

/** During prerendering, the active page writes its metadata here. */
export interface HeadStore {
  data: HeadData | null
}

const HeadContext = createContext<HeadStore | null>(null)
export const HeadProvider = HeadContext.Provider

export const fullTitle = (title: string) => (/\bZawatu\b/.test(title) ? title : `${title} — Zawatu`)

const BASE = import.meta.env.BASE_URL.replace(/\/+$/, '')

function setMeta(attr: 'name' | 'property', key: string, value: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.content = value
}

function setLink(rel: string, href: string, hreflang?: string) {
  const selector = hreflang ? `link[rel="${rel}"][hreflang="${hreflang}"]` : `link[rel="${rel}"]:not([hreflang])`
  let el = document.head.querySelector<HTMLLinkElement>(selector)
  if (!el) {
    el = document.createElement('link')
    el.rel = rel
    if (hreflang) el.hreflang = hreflang
    document.head.appendChild(el)
  }
  el.href = href
}

/**
 * Declares the page title and description. The prerenderer reads them from the
 * HeadStore; in the browser they are applied on navigation.
 */
export function Seo({ title, description, noindex }: HeadData) {
  const store = useContext(HeadContext)
  const lang = useLang()
  const { pathname } = useLocation()
  if (store) store.data = { title, description, noindex }

  useEffect(() => {
    const page = pathname.replace(/^\/fr(?=\/|$)/, '') || '/'
    const url = SITE.url + BASE + pathname
    document.title = fullTitle(title)
    document.documentElement.lang = lang
    setMeta('name', 'description', description)
    setMeta('name', 'robots', noindex ? 'noindex,follow' : 'index,follow')
    setMeta('property', 'og:title', fullTitle(title))
    setMeta('property', 'og:description', description)
    setMeta('property', 'og:url', url)
    setMeta('property', 'og:locale', lang === 'fr' ? 'fr_FR' : 'en_GB')
    setLink('canonical', url)
    setLink('alternate', SITE.url + BASE + page, 'en')
    setLink('alternate', SITE.url + BASE + '/fr' + page, 'fr')
    setLink('alternate', SITE.url + BASE + page, 'x-default')
  }, [title, description, noindex, lang, pathname])

  return null
}
