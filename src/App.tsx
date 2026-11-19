import { domAnimation, LazyMotion, MotionConfig } from 'motion/react'
import { Footer } from './components/layout/Footer'
import { Header } from './components/layout/Header'
import { About } from './components/sections/About'
import { Contact } from './components/sections/Contact'
import { Education } from './components/sections/Education'
import { Experience } from './components/sections/Experience'
import { GitHubActivity } from './components/sections/GitHubActivity'
import { Hero } from './components/sections/Hero'
import { Projects } from './components/sections/Projects'
import { Skills } from './components/sections/Skills'
import { useTheme } from './hooks/useTheme'

export default function App() {
  const { theme, toggleTheme } = useTheme()

  return (
    // LazyMotion keeps the animation bundle small; `strict` enforces the light
    // `m` components. reducedMotion="user" drops transform and layout
    // animation for visitors who ask the OS for reduced motion.
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:text-accent-ink"
        >
          Skip to main content
        </a>

        <Header theme={theme} onToggleTheme={toggleTheme} />

        <main id="main" tabIndex={-1} className="outline-none">
          <Hero />
          <About />
          <Projects />
          <GitHubActivity />
          <Skills />
          <Experience />
          <Education />
          <Contact />
        </main>

        <Footer />
      </MotionConfig>
    </LazyMotion>
  )
}
