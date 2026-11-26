import { afterEach, beforeEach, vi } from 'vitest'

/**
 * Shared test setup.
 * - Unit tests never use the network: any fetch that a test has not stubbed
 *   itself fails the test.
 * - Stubs, spies and fake timers are restored after every test.
 */
beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn(() => {
      throw new Error('Unexpected network request in unit test')
    }),
  )
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})
