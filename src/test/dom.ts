import { act } from '@testing-library/react'
import { vi, type Mock } from 'vitest'

/**
 * Explicit stand-ins for browser APIs that jsdom lacks or cannot model (it has
 * no layout engine). Each one is installed with vi.stubGlobal, so the shared
 * setup removes it after every test.
 */

/** A promise that the test settles by hand, so async order is deterministic. */
export function deferred<T>() {
  let resolve!: (value: T) => void
  let reject!: (reason: unknown) => void
  const promise = new Promise<T>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

/** Settles a deferred inside act(), then lets React apply the update. */
export async function settle(run: () => void) {
  await act(async () => {
    run()
  })
}

export interface FakeObserver {
  callback: IntersectionObserverCallback
  options: IntersectionObserverInit | undefined
  observed: Set<Element>
  disconnect: Mock<() => void>
  /** Reports elements entering or leaving the observed area. */
  report: (changes: [element: Element, isIntersecting: boolean][]) => void
}

/** Replaces IntersectionObserver; returns every observer created. */
export function installIntersectionObserver(): FakeObserver[] {
  const observers: FakeObserver[] = []
  class FakeIntersectionObserver {
    readonly root = null
    readonly rootMargin: string
    readonly thresholds: number[] = []
    private readonly fake: FakeObserver
    constructor(callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
      this.rootMargin = options?.rootMargin ?? ''
      const observed = new Set<Element>()
      this.fake = {
        callback,
        options,
        observed,
        disconnect: vi.fn<() => void>(() => observed.clear()),
        report: (changes) => {
          const entries = changes.map(
            ([target, isIntersecting]) => ({ target, isIntersecting }) as IntersectionObserverEntry,
          )
          act(() => callback(entries, this as unknown as IntersectionObserver))
        },
      }
      observers.push(this.fake)
    }
    observe(element: Element) {
      this.fake.observed.add(element)
    }
    unobserve(element: Element) {
      this.fake.observed.delete(element)
    }
    disconnect() {
      this.fake.disconnect()
    }
    takeRecords() {
      return []
    }
  }
  vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver)
  return observers
}

export interface FakeMediaQuery {
  /** Changes whether the query matches and notifies its listeners. */
  setMatches: (matches: boolean) => void
  listenerCount: () => number
}

/** Replaces matchMedia with one controllable query result for every query. */
export function installMatchMedia(initial = false): FakeMediaQuery {
  let matches = initial
  const listeners = new Set<(event: MediaQueryListEvent) => void>()
  vi.stubGlobal('matchMedia', (media: string) => ({
    get matches() {
      return matches
    },
    media,
    onchange: null,
    addEventListener: (_type: string, listener: (event: MediaQueryListEvent) => void) => listeners.add(listener),
    removeEventListener: (_type: string, listener: (event: MediaQueryListEvent) => void) =>
      listeners.delete(listener),
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  }))
  return {
    setMatches: (next) => {
      matches = next
      act(() => listeners.forEach((listener) => listener({ matches: next, media: '' } as MediaQueryListEvent)))
    },
    listenerCount: () => listeners.size,
  }
}
