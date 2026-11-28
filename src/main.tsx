import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/geist'
import '@fontsource-variable/geist-mono'
import '@fontsource-variable/outfit'
import './index.css'
import App from './App.tsx'

// Printing shows the page in its final state. The print styles in index.css
// cover content that never animated; this finishes any animation still running
// (such as the hero entrance), which some browsers let override those styles.
window.addEventListener('beforeprint', () => {
  document.getAnimations().forEach((animation) => animation.finish())
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
