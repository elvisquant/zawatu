import { Suspense } from 'react'
import { Outlet } from 'react-router'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { ScrollManager } from './components/ScrollManager'
import { CommandPalette } from './components/search/CommandPalette'
import { SearchProvider } from './components/search/SearchContext'
import type { Lang } from './content/types'
import { LangProvider } from './i18n/lang'
import { STRINGS } from './i18n/strings'

export default function Layout({ lang }: { lang: Lang }) {
  return (
    <LangProvider value={lang}>
      <SearchProvider>
        <a className="skip-link" href="#main">
          {STRINGS[lang].nav.skip}
        </a>
        <Header />
        <main id="main" tabIndex={-1}>
          <Suspense fallback={<div className="page-loading" aria-busy="true" />}>
            <Outlet />
          </Suspense>
        </main>
        <Footer />
        <CommandPalette />
        <ScrollManager />
      </SearchProvider>
    </LangProvider>
  )
}
