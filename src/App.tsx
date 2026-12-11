import { PageShell } from './components/layout/PageShell'
import { Contact } from './components/sections/Contact'
import { Experience } from './components/sections/Experience'
import { GitHubActivity } from './components/sections/GitHubActivity'
import { Hero } from './components/sections/Hero'
import { Projects } from './components/sections/Projects'
import { Skills } from './components/sections/Skills'

/** The homepage: introduction, projects, skills, background, then contact. */
export default function App() {
  return (
    <PageShell>
      <Hero />
      <Projects />
      <Skills />
      <Experience />
      <GitHubActivity />
      <Contact />
    </PageShell>
  )
}
