import { useEffect, useState } from 'react'

/**
 * Tracks which section is currently in the reading position so the header
 * can mark the matching link with aria-current.
 */
export function useActiveSection(ids: readonly string[]): string | null {
  const [activeId, setActiveId] = useState<string | null>(null)

  useEffect(() => {
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((element): element is HTMLElement => element !== null)

    if (elements.length === 0 || !('IntersectionObserver' in window)) return

    const visible = new Set<string>()

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id)
          else visible.delete(entry.target.id)
        }
        // The first section (in document order) crossing the band wins.
        setActiveId(ids.find((id) => visible.has(id)) ?? null)
      },
      // A thin band a little below the sticky header.
      { rootMargin: '-25% 0px -70% 0px' },
    )

    elements.forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [ids])

  return activeId
}
