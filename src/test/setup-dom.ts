import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

/**
 * Extra setup for component and hook tests (jsdom). Runs after setup.ts, and
 * its afterEach runs first, so components unmount (removing their listeners)
 * before stubs and timers are restored.
 * - Rendered trees are unmounted and the document is reset.
 * - Storage and the URL are cleared, so no test sees another's state.
 */
afterEach(() => {
  cleanup()
  document.body.innerHTML = ''
  document.documentElement.className = ''
  localStorage.clear()
  sessionStorage.clear()
  window.history.replaceState(null, '', '/')
})
