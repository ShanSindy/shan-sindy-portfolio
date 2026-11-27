import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { installIntersectionObserver, type FakeObserver } from '../test/dom'
import { useActiveSection } from './useActiveSection'

/**
 * jsdom has no layout, so the page geometry (scroll position, viewport and
 * document height), IntersectionObserver and animation frames are all
 * controlled explicitly here.
 */
const ids = ['about', 'projects', 'contact'] as const

let observers: FakeObserver[]
let frames: Map<number, FrameRequestCallback>
let nextFrame: number

function setPage({ scrollY, innerHeight = 1000, scrollHeight = 5000 }: {
  scrollY: number
  innerHeight?: number
  scrollHeight?: number
}) {
  vi.stubGlobal('scrollY', scrollY)
  vi.stubGlobal('innerHeight', innerHeight)
  vi.spyOn(document.documentElement, 'scrollHeight', 'get').mockReturnValue(scrollHeight)
}

/** Runs the animation frames that are waiting, as the browser would. */
function flushFrames() {
  const pending = [...frames.values()]
  frames.clear()
  act(() => pending.forEach((callback) => callback(performance.now())))
}

function fire(type: 'scroll' | 'resize') {
  window.dispatchEvent(new Event(type))
}

const section = (id: string) => document.getElementById(id)!

beforeEach(() => {
  for (const id of ids) {
    const element = document.createElement('section')
    element.id = id
    document.body.append(element)
  }
  observers = installIntersectionObserver()
  frames = new Map()
  nextFrame = 0
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    frames.set(++nextFrame, callback)
    return nextFrame
  })
  vi.stubGlobal('cancelAnimationFrame', (handle: number) => frames.delete(handle))
  setPage({ scrollY: 0 })
})

describe('useActiveSection', () => {
  it('marks the first section, in document order, that crosses the reading band', () => {
    const { result } = renderHook(() => useActiveSection(ids))
    expect(result.current).toBeNull()
    expect(observers).toHaveLength(1)
    expect(observers[0].options?.rootMargin).toBe('-25% 0px -70% 0px')
    expect(observers[0].observed).toEqual(new Set(ids.map(section)))

    // Reported out of order: document order still decides.
    observers[0].report([
      [section('projects'), true],
      [section('about'), true],
    ])
    expect(result.current).toBe('about')

    observers[0].report([[section('about'), false]])
    expect(result.current).toBe('projects')

    observers[0].report([[section('projects'), false]])
    expect(result.current).toBeNull()
  })

  it('marks the last section at the bottom of the page, even when it never reaches the band', () => {
    const { result } = renderHook(() => useActiveSection(ids))
    observers[0].report([[section('projects'), true]])

    setPage({ scrollY: 4000 })
    fire('scroll')
    flushFrames()
    expect(result.current).toBe('contact')
  })

  it('treats a fractional position within 1px of the bottom as the bottom', () => {
    const { result } = renderHook(() => useActiveSection(ids))
    observers[0].report([[section('projects'), true]])

    setPage({ scrollY: 3998.5 })
    fire('scroll')
    flushFrames()
    expect(result.current).toBe('projects')

    setPage({ scrollY: 3999.25 })
    fire('scroll')
    flushFrames()
    expect(result.current).toBe('contact')
  })

  it('returns to the section in the band after scrolling away from the bottom', () => {
    setPage({ scrollY: 4000 })
    const { result } = renderHook(() => useActiveSection(ids))
    // Checked straight away on mount, without waiting for a scroll.
    expect(result.current).toBe('contact')

    observers[0].report([[section('projects'), true]])
    expect(result.current).toBe('contact')

    setPage({ scrollY: 3000 })
    fire('scroll')
    flushFrames()
    expect(result.current).toBe('projects')
  })

  it('checks again on resize, and at most once per frame however many events fire', () => {
    const { result } = renderHook(() => useActiveSection(ids))
    observers[0].report([[section('projects'), true]])

    // A taller window now reaches the bottom without any scrolling.
    setPage({ scrollY: 3800, innerHeight: 1200 })
    fire('resize')
    fire('resize')
    fire('scroll')
    expect(frames.size).toBe(1)
    flushFrames()
    expect(result.current).toBe('contact')
  })

  it('never treats a page that does not scroll as being at the bottom', () => {
    setPage({ scrollY: 0, innerHeight: 1000, scrollHeight: 1000 })
    const { result } = renderHook(() => useActiveSection(ids))
    observers[0].report([[section('about'), true]])
    expect(result.current).toBe('about')
  })

  it('stops observing and removes its listeners and pending frame on unmount', () => {
    const removeListener = vi.spyOn(window, 'removeEventListener')
    const { result, unmount } = renderHook(() => useActiveSection(ids))
    observers[0].report([[section('projects'), true]])
    fire('scroll')
    expect(frames.size).toBe(1)

    unmount()
    expect(observers[0].disconnect).toHaveBeenCalledTimes(1)
    expect(frames.size).toBe(0)
    const removed = removeListener.mock.calls.map(([type]) => type)
    expect(removed).toEqual(expect.arrayContaining(['scroll', 'resize']))

    // Later events schedule nothing.
    setPage({ scrollY: 4000 })
    fire('scroll')
    fire('resize')
    expect(frames.size).toBe(0)
    expect(result.current).toBe('projects')
  })
})
