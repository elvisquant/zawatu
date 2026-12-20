import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router'
import Layout from './Layout'
import Home from './pages/Home'
import NotFound from './pages/NotFound'

const Services = lazy(() => import('./pages/Services'))
const ServiceDetail = lazy(() => import('./pages/ServiceDetail'))
const Consultation = lazy(() => import('./pages/Consultation'))
const Approach = lazy(() => import('./pages/Approach'))
const About = lazy(() => import('./pages/About'))
const Contact = lazy(() => import('./pages/Contact'))
const Journal = lazy(() => import('./pages/Journal'))
const Article = lazy(() => import('./pages/Article'))
const Transparency = lazy(() => import('./pages/Transparency'))
const ZafLibrary = lazy(() => import('./pages/zaf/ZafLibrary'))
const ZafBook = lazy(() => import('./pages/zaf/ZafBook'))
const ZafSection = lazy(() => import('./pages/zaf/ZafSection'))
const ZafGovernance = lazy(() => import('./pages/zaf/ZafGovernance'))
const ZafChangelog = lazy(() => import('./pages/zaf/ZafChangelog'))
const CaseStudy = lazy(() => import('./pages/zaf/CaseStudy'))
const ReferenceStudy = lazy(() => import('./pages/zaf/ReferenceStudy'))
const DossierChapter = lazy(() => import('./pages/zaf/DossierChapter'))
// The admin (ZMS) is a separate client-only app, loaded only on /zms/ URLs.
const ZmsApp = lazy(() => import('./zms/ZmsApp'))

/** Page routes, mounted once per language (English at the root, French under /fr). */
const pages = (
  <>
    <Route index element={<Home />} />
    <Route path="services" element={<Services />} />
    <Route path="services/:slug" element={<ServiceDetail />} />
    <Route path="consultation" element={<Consultation />} />
    <Route path="approach" element={<Approach />} />
    <Route path="about" element={<About />} />
    <Route path="contact" element={<Contact />} />
    <Route path="blog" element={<Journal />} />
    <Route path="blog/:slug" element={<Article />} />
    <Route path="transparency" element={<Transparency />} />
    <Route path="zaf" element={<ZafLibrary />} />
    <Route path="zaf/books/:book" element={<ZafBook />} />
    <Route path="zaf/books/:book/:section" element={<ZafSection />} />
    <Route path="zaf/governance" element={<ZafGovernance />} />
    <Route path="zaf/changelog" element={<ZafChangelog />} />
    <Route path="zaf/case-study" element={<CaseStudy />} />
    <Route path="zaf/reference-study" element={<ReferenceStudy />} />
    <Route path="zaf/documentation/:chapter" element={<DossierChapter />} />
    <Route path="*" element={<NotFound />} />
  </>
)

export default function App() {
  return (
    <Routes>
      <Route
        path="/zms/*"
        element={
          <Suspense fallback={<div className="zms-boot" aria-busy="true" />}>
            <ZmsApp />
          </Suspense>
        }
      />
      <Route path="/fr" element={<Layout lang="fr" />}>
        {pages}
      </Route>
      <Route path="/" element={<Layout lang="en" />}>
        {pages}
      </Route>
    </Routes>
  )
}
