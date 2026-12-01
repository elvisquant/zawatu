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

// Prerendered pages are hydrated. The dev server (empty root) and 404.html,
// which GitHub Pages serves at any unknown URL, render on the client instead.
if (container.firstElementChild && !container.dataset.clientRender) hydrateRoot(container, app)
else createRoot(container).render(app)
