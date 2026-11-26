import { afterEach, beforeEach, vi, type Mock } from 'vitest'

/**
 * Shared test setup.
 * - Unit tests never use the network: any fetch that a test has not stubbed
 *   itself throws, and also fails the test afterwards, even if the code under
 *   test caught the error.
 * - Stubs, spies and fake timers are restored after every test.
 */
let unexpectedFetch: Mock<typeof fetch>

beforeEach(() => {
  unexpectedFetch = vi.fn<typeof fetch>(() => {
    throw new Error('Unexpected network request in unit test')
  })
  vi.stubGlobal('fetch', unexpectedFetch)
})

afterEach(() => {
  const attempts = unexpectedFetch.mock.calls.length
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  if (attempts > 0) {
    throw new Error(`Unexpected network request in unit test (${attempts} attempt(s) to an unmocked fetch)`)
  }
})
