/** Entry point for the case study pages; the project comes from the page. */
import '@fontsource-variable/geist'
import '@fontsource-variable/geist-mono'
import '@fontsource-variable/outfit'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { CaseStudyPage } from './components/project/CaseStudyPage'
import type { Project } from './data/projects'
import './index.css'

const root = document.getElementById('root')!

createRoot(root).render(
  <StrictMode>
    <CaseStudyPage slug={root.dataset.project as Project['slug']} />
  </StrictMode>,
)
