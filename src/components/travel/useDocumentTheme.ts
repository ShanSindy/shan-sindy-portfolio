import { useSyncExternalStore } from 'react'
import type { Theme } from '../../hooks/useTheme'

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
  return () => observer.disconnect()
}

const read = (): Theme => (document.documentElement.classList.contains('dark') ? 'dark' : 'light')

/** The current theme, read from the <html> class so it follows the header toggle. */
export function useDocumentTheme(): Theme {
  return useSyncExternalStore(subscribe, read, () => 'dark')
}
