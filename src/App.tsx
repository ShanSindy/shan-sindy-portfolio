import { PageShell } from './components/layout/PageShell'
import { About } from './components/sections/About'
import { Contact } from './components/sections/Contact'
import { Experience } from './components/sections/Experience'
import { GitHubActivity } from './components/sections/GitHubActivity'
import { Hero } from './components/sections/Hero'
import { Projects } from './components/sections/Projects'
import { Skills } from './components/sections/Skills'
import { Travel } from './components/sections/Travel'

/** The homepage: introduction, about, projects, skills, background, GitHub, travel, then contact. */
export default function App() {
  return (
    <PageShell>
      <Hero />
      <About />
      <Projects />
      <Skills />
      <Experience />
      <GitHubActivity />
      <Travel />
      <Contact />
    </PageShell>
  )
}
