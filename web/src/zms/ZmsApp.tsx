import './zms.css'
import { useEffect, type ReactNode } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router'
import { useSession } from './auth'
import { Shell } from './Shell'
import { ZmsStoreProvider } from './store'
import { ToastProvider } from './ui'
import ArticleEditor from './screens/ArticleEditor'
import Expertise from './screens/Expertise'
import Journal from './screens/Journal'
import Login from './screens/Login'
import Media from './screens/Media'
import Navigation from './screens/Navigation'
import Overview from './screens/Overview'
import PageEditor from './screens/PageEditor'
import Pages from './screens/Pages'
import Settings from './screens/Settings'
import Zaf from './screens/Zaf'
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
      <ToastProvider>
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
            <Route path="zaf" element={<Zaf />} />
            <Route path="journal" element={<Journal />} />
            <Route path="journal/:id" element={<ArticleEditor />} />
            <Route path="expertise" element={<Expertise />} />
            <Route path="media" element={<Media />} />
            <Route path="navigation" element={<Navigation />} />
            <Route path="settings" element={<Settings />} />
            <Route path="*" element={<ZmsNotFound />} />
          </Route>
        </Routes>
      </ToastProvider>
    </div>
  )
}
