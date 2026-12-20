import '@fontsource-variable/inter'
import '@fontsource-variable/urbanist'
import '@fontsource-variable/fira-code'
import './styles/index.css'
import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import App from './App'

const basename = import.meta.env.BASE_URL.replace(/\/+$/, '') || '/'
const container = document.getElementById('root')!

const app = (
  <StrictMode>
    <BrowserRouter basename={basename}>
      <App />
    </BrowserRouter>
  </StrictMode>
)

// Prerendered pages are hydrated. The dev server (empty root), 404.html (which
// GitHub Pages serves at any unknown URL) and the admin (ZMS, client-only) render
// on the client instead, whatever HTML the server fell back to.
const isAdmin = window.location.pathname.startsWith(`${basename === '/' ? '' : basename}/zms/`)
if (container.firstElementChild && !container.dataset.clientRender && !isAdmin) hydrateRoot(container, app)
else createRoot(container).render(app)
