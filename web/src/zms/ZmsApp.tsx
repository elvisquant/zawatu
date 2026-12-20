import './zms.css'
import { useEffect, type ReactNode } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router'
import { useSession } from './auth'
import { Shell } from './Shell'
import { ZmsStoreProvider } from './store'
import { AlertProvider } from './alert'
import About from './screens/About'
import ArticleEditor from './screens/ArticleEditor'
import Comments from './screens/Comments'
import Expertise from './screens/Expertise'
import ExpertiseEditor from './screens/ExpertiseEditor'
import Journal from './screens/Journal'
import Login from './screens/Login'
import Media from './screens/Media'
import Overview from './screens/Overview'
import PageEditor from './screens/PageEditor'
import Pages from './screens/Pages'
import Settings from './screens/Settings'
import Visitors, { Countries, PageViews, People } from './screens/Visitors'
import Zaf from './screens/Zaf'
import ZafBookEditor from './screens/ZafBookEditor'
import ZafReleaseEditor from './screens/ZafReleaseEditor'
import ZafSectionEditor from './screens/ZafSectionEditor'
import ZmsNotFound from './screens/ZmsNotFound'

/** Keeps the admin out of search engines. */
function useNoIndex() {
  useEffect(() => {
    let meta = document.head.querySelector<HTMLMetaElement>('meta[name="robots"]')
    if (!meta) {
      meta = document.createElement('meta')
      meta.name = 'robots'
      document.head.appendChild(meta)
    }
    meta.content = 'noindex,nofollow'
    document.documentElement.lang = 'en'
  }, [])
}

function RequireAuth({ children }: { children: ReactNode }) {
  const session = useSession()
  const location = useLocation()
  if (!session) {
    const next = location.pathname + location.search
    return <Navigate to={`/zms/login/?next=${encodeURIComponent(next)}`} replace />
  }
  return <>{children}</>
}

export default function ZmsApp() {
  useNoIndex()
  return (
    <div className="zms">
      <AlertProvider>
        <Routes>
          <Route path="login" element={<Login />} />
          <Route
            element={
              <RequireAuth>
                <ZmsStoreProvider>
                  <Shell />
                </ZmsStoreProvider>
              </RequireAuth>
            }
          >
            <Route index element={<Overview />} />
            <Route path="pages" element={<Pages />} />
            <Route path="pages/:id" element={<PageEditor />} />
            <Route path="about" element={<About />} />
            <Route path="journal" element={<Journal />} />
            <Route path="journal/new" element={<ArticleEditor />} />
            <Route path="journal/:id" element={<ArticleEditor />} />
            <Route path="comments" element={<Comments />} />
            <Route path="zaf" element={<Zaf />} />
            <Route path="zaf/books/:slug" element={<ZafBookEditor />} />
            <Route path="zaf/sections/:id" element={<ZafSectionEditor />} />
            <Route path="zaf/releases/:id" element={<ZafReleaseEditor />} />
            <Route path="expertise" element={<Expertise />} />
            <Route path="expertise/:slug" element={<ExpertiseEditor />} />
            <Route path="visitors" element={<Visitors />} />
            <Route path="visitors/page-views" element={<PageViews />} />
            <Route path="visitors/countries" element={<Countries />} />
            <Route path="visitors/people" element={<People />} />
            <Route path="media" element={<Media />} />
            <Route path="settings" element={<Settings />} />
            <Route path="*" element={<ZmsNotFound />} />
          </Route>
        </Routes>
      </AlertProvider>
    </div>
  )
}
