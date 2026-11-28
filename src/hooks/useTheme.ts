import { useCallback, useEffect, useState } from 'react'

export type Theme = 'light' | 'dark'

const STORAGE_KEY = 'theme'

/**
 * The browser bar colour for each theme: its --canvas in src/index.css. The
 * inline script in index.html sets the same values before React loads.
 */
export const themeColors: Record<Theme, string> = { dark: '#050b0d', light: '#f1f7f7' }

/** The inline script in index.html has already set the class before React mounts. */
function readInitialTheme(): Theme {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light'
}

/** Dark is the default; a visitor's explicit choice is remembered. */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(readInitialTheme)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', themeColors[theme])
  }, [theme])

  const toggleTheme = useCallback(() => {
    setTheme((current) => {
      const next: Theme = current === 'dark' ? 'light' : 'dark'
      try {
        localStorage.setItem(STORAGE_KEY, next)
      } catch {
        /* storage unavailable: the choice lasts for this visit only */
      }
      return next
    })
  }, [])

  return { theme, toggleTheme }
}
