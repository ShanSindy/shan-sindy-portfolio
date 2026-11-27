import { useEffect, useState } from 'react'

/**
 * Tracks which section is currently in the reading position so the header
 * can mark the matching link with aria-current.
 *
 * A section is active when it crosses a thin band a little below the sticky
 * header. The last section is often too short to ever reach that band on tall
 * screens, so it also becomes active whenever the page is scrolled to the
 * bottom.
 */
export function useActiveSection(ids: readonly string[]): string | null {
  const [activeId, setActiveId] = useState<string | null>(null)

  useEffect(() => {
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((element): element is HTMLElement => element !== null)

    if (elements.length === 0 || !('IntersectionObserver' in window)) return

    const lastId = elements[elements.length - 1].id
    const visible = new Set<string>()
    let atBottom = false
    let frame = 0

    const update = () => {
      // The first section (in document order) crossing the band wins.
      setActiveId(atBottom ? lastId : (ids.find((id) => visible.has(id)) ?? null))
    }

    // Scroll positions can be fractional, so allow a pixel of tolerance.
    const checkBottom = () => {
      frame = 0
      const root = document.documentElement
      const bottom = root.scrollHeight > window.innerHeight && window.scrollY + window.innerHeight >= root.scrollHeight - 1
      if (bottom !== atBottom) {
        atBottom = bottom
        update()
      }
    }
    // At most one check per frame, however often scroll and resize fire.
    const scheduleCheck = () => {
      if (!frame) frame = window.requestAnimationFrame(checkBottom)
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id)
          else visible.delete(entry.target.id)
        }
        update()
      },
      // A thin band a little below the sticky header.
      { rootMargin: '-25% 0px -70% 0px' },
    )

    elements.forEach((element) => observer.observe(element))
    window.addEventListener('scroll', scheduleCheck, { passive: true })
    window.addEventListener('resize', scheduleCheck)
    checkBottom()
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', scheduleCheck)
      window.removeEventListener('resize', scheduleCheck)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [ids])

  return activeId
}
