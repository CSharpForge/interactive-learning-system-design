import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/space-grotesk'
import './i18n'
import './styles/tokens.css'
import './styles/global.css'
import './styles/motion.css'
import './styles/deeper.css'
import { App } from './app/App'
import { legacyHashTarget } from './app/router'

// Old links used #/<topic>/<n>; move them to the matching path before the first render.
const moved = legacyHashTarget(window.location.hash)
if (moved !== null) window.history.replaceState(null, '', moved)

// The page arrives prerendered (English) for search engines and link previews. createRoot, not
// hydrateRoot: the learner's language, theme and progress differ from the prerendered snapshot,
// so React renders fresh and replaces it.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
