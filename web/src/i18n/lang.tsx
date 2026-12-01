import { createContext, useCallback, useContext } from 'react'
import type { Lang } from '../content/types'
import { STRINGS, type Strings } from './strings'

const LangContext = createContext<Lang>('en')

export const LangProvider = LangContext.Provider

export function useLang(): Lang {
  return useContext(LangContext)
}

export function useT(): Strings {
  return STRINGS[useLang()]
}

/** Router path for a page in a given language. `page` is relative, e.g. `zaf/` or `''`. */
export function localePath(lang: Lang, page = ''): string {
  const clean = page.replace(/^\/+/, '')
  return (lang === 'fr' ? '/fr/' : '/') + clean
}

export function useLocalePath() {
  const lang = useLang()
  return useCallback((page = '') => localePath(lang, page), [lang])
}

/** Strips the language prefix from a router pathname: `/fr/zaf/` → `zaf/`. */
export function pagePath(pathname: string): string {
  return pathname.replace(/^\/fr(?=\/|$)/, '').replace(/^\/+/, '')
}

export function otherLang(lang: Lang): Lang {
  return lang === 'en' ? 'fr' : 'en'
}

const DATE_FORMATS: Record<Lang, Intl.DateTimeFormat> = {
  en: new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }),
  fr: new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }),
}

/** Formats an ISO date (YYYY-MM-DD) deterministically on server and client. */
export function formatDate(iso: string, lang: Lang): string {
  const date = new Date(`${iso}T00:00:00Z`)
  return Number.isNaN(date.getTime()) ? iso : DATE_FORMATS[lang].format(date)
}
