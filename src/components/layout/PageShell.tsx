import { domAnimation, LazyMotion, MotionConfig } from 'motion/react'
import { useEffect, type ReactNode } from 'react'
import { useTheme } from '../../hooks/useTheme'
import { Footer } from './Footer'
import { Header } from './Header'

/** Skip link, header, main landmark and footer shared by every page. */
export function PageShell({ children, base }: { children: ReactNode; base?: string }) {
  const { theme, toggleTheme } = useTheme()

  // The browser looks for a "#section" address before React has rendered the
  // page, so go there once it exists (links from a case study, shared links).
  useEffect(() => {
    const id = window.location.hash.slice(1)
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' })
  }, [])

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

        <Header theme={theme} onToggleTheme={toggleTheme} base={base} />

        <main id="main" tabIndex={-1} className="outline-none">
          {children}
        </main>

        <Footer />
      </MotionConfig>
    </LazyMotion>
  )
}
