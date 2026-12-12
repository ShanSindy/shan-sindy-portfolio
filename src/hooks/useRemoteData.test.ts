import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { deferred, settle } from '../test/dom'
import { useRemoteData } from './useRemoteData'

/**
 * Every load returns a promise the test settles by hand, so the order in
 * which requests finish is chosen explicitly instead of left to timing.
 */
function controlledLoader() {
  const calls: { fresh: boolean; request: ReturnType<typeof deferred<string>> }[] = []
  const load = vi.fn((fresh: boolean) => {
    const request = deferred<string>()
    calls.push({ fresh, request })
    return request.promise
  })
  return { load, calls }
}

const REFRESH_MS = 60_000

/** Fake interval timers and clock; promises and React stay real. */
function useFakeClock() {
  vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'Date'] })
  vi.setSystemTime(new Date('2026-11-01T12:00:00Z'))
}

function advance(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms)
  })
}

function setVisibility(state: DocumentVisibilityState) {
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue(state)
  act(() => {
    document.dispatchEvent(new Event('visibilitychange'))
  })
}

describe('useRemoteData', () => {
  it('stays loading and requests nothing until enabled', () => {
    const { load } = controlledLoader()
    const { result, rerender } = renderHook(({ enabled }) => useRemoteData(load, enabled), {
      initialProps: { enabled: false },
    })
    expect(result.current.status).toBe('loading')
    expect(load).not.toHaveBeenCalled()

    rerender({ enabled: true })
    expect(load).toHaveBeenCalledExactlyOnceWith(false)
  })

  it('reports success with the data and when it arrived', async () => {
    useFakeClock()
    const { load, calls } = controlledLoader()
    const { result } = renderHook(() => useRemoteData(load, true))
    expect(result.current.status).toBe('loading')

    await settle(() => calls[0].request.resolve('first'))
    expect(result.current).toMatchObject({
      status: 'success',
      data: 'first',
      updatedAt: Date.parse('2026-11-01T12:00:00Z'),
    })
  })

  it('reports an error, and a retry loads again with fresh: true', async () => {
    const { load, calls } = controlledLoader()
    const { result } = renderHook(() => useRemoteData(load, true))

    await settle(() => calls[0].request.reject(new Error('offline')))
    expect(result.current.status).toBe('error')

    act(() => result.current.retry())
    expect(result.current.status).toBe('loading')
    expect(calls).toHaveLength(2)
    expect(calls[1].fresh).toBe(true)

    await settle(() => calls[1].request.resolve('recovered'))
    expect(result.current).toMatchObject({ status: 'success', data: 'recovered' })
  })

  it('ignores a request that settles after unmount', async () => {
    const { load, calls } = controlledLoader()
    const { result, unmount } = renderHook(() => useRemoteData(load, true))
    unmount()

    await settle(() => calls[0].request.resolve('too late'))
    expect(result.current.status).toBe('loading')
  })

  it('never lets an older, slower response replace newer data', async () => {
    useFakeClock()
    const { load, calls } = controlledLoader()
    const { result } = renderHook(() => useRemoteData(load, true, REFRESH_MS))

    // The initial request is still pending when the first refresh starts.
    advance(REFRESH_MS)
    expect(calls).toHaveLength(2)
    expect(calls[1].fresh).toBe(true)

    await settle(() => calls[1].request.resolve('newer'))
    expect(result.current).toMatchObject({ status: 'success', data: 'newer' })

    await settle(() => calls[0].request.resolve('older'))
    expect(result.current).toMatchObject({ status: 'success', data: 'newer' })
  })

  it('keeps data from a refresh that finished while a retry was still pending, when the retry fails', async () => {
    useFakeClock()
    const { load, calls } = controlledLoader()
    const { result } = renderHook(() => useRemoteData(load, true, REFRESH_MS))
    await settle(() => calls[0].request.reject(new Error('offline')))
    expect(result.current.status).toBe('error')

    act(() => result.current.retry())
    // A refresh overlaps the retry and succeeds first.
    advance(REFRESH_MS)
    expect(calls).toHaveLength(3)
    await settle(() => calls[2].request.resolve('from refresh'))
    expect(result.current).toMatchObject({ status: 'success', data: 'from refresh' })

    await settle(() => calls[1].request.reject(new Error('retry failed')))
    expect(result.current).toMatchObject({ status: 'success', data: 'from refresh' })
  })

  it('keeps the last good data when a refresh fails', async () => {
    useFakeClock()
    const { load, calls } = controlledLoader()
    const { result } = renderHook(() => useRemoteData(load, true, REFRESH_MS))
    await settle(() => calls[0].request.resolve('good'))
    const before = result.current

    advance(REFRESH_MS)
    await settle(() => calls[1].request.reject(new Error('offline')))
    expect(result.current).toMatchObject({ status: 'success', data: 'good' })
    expect(result.current.status === 'success' && result.current.updatedAt).toBe(
      before.status === 'success' && before.updatedAt,
    )
  })

  it('skips refreshes while the tab is hidden and catches up when a stale tab becomes visible', async () => {
    useFakeClock()
    const { load, calls } = controlledLoader()
    renderHook(() => useRemoteData(load, true, REFRESH_MS))
    await settle(() => calls[0].request.resolve('good'))

    setVisibility('hidden')
    advance(REFRESH_MS * 2)
    expect(calls).toHaveLength(1)

    // Stale: returning to the tab refreshes straight away.
    setVisibility('visible')
    expect(calls).toHaveLength(2)
    expect(calls[1].fresh).toBe(true)
    // Not stale: returning again right after that attempt does nothing.
    setVisibility('hidden')
    setVisibility('visible')
    expect(calls).toHaveLength(2)
  })
})

describe('useRemoteData freshness probe', () => {
  it('reloads only when the probe reports stale data', async () => {
    useFakeClock()
    try {
      const { load, calls } = controlledLoader()
      const answers = [false, true, false]
      const probe = { everyMs: REFRESH_MS, check: vi.fn(() => Promise.resolve(answers.shift() ?? false)) }
      renderHook(() => useRemoteData(load, true, undefined, probe))
      await act(async () => {})
      expect(probe.check).toHaveBeenCalledTimes(1) // immediate check: fresh
      expect(calls).toHaveLength(1) // initial load only

      advance(REFRESH_MS)
      await act(async () => {})
      expect(probe.check).toHaveBeenCalledTimes(2) // stale
      expect(calls).toHaveLength(2)
      expect(calls[1].fresh).toBe(true)
      calls[1].request.resolve('fresh')
      await act(async () => {
        await Promise.resolve()
        await Promise.resolve()
        await Promise.resolve()
      })

      advance(REFRESH_MS)
      await act(async () => {})
      expect(probe.check).toHaveBeenCalledTimes(3) // fresh again
      expect(calls).toHaveLength(2)
    } finally {
      vi.useRealTimers()
    }
  })
})
