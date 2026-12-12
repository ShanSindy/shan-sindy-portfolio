import type { Place } from '../../data/travel'
import { categoryOf } from '../../data/travel'

const colors = { home: 'text-place-home', 'family-roots': 'text-place-roots', explored: 'text-accent' } as const

/**
 * The mark for each kind of place, so the three kinds differ in shape as well
 * as colour: a house for home, a star for family roots, a ring for places explored.
 */
export function PlaceGlyph({ place, className = 'h-4 w-4' }: { place: Pick<Place, 'group'>; className?: string }) {
  const category = categoryOf(place)
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className={`${className} shrink-0 ${colors[category]}`}>
      {category === 'home' && (
        <path d="M8 1.8 1.6 7.4h1.8v6.2h3.5V9.8h2.2v3.8h3.5V7.4h1.8z" fill="currentColor" stroke="var(--raised)" strokeWidth="0.8" strokeLinejoin="round" />
      )}
      {category === 'family-roots' && (
        <path
          d="m8 1.2 1.9 4.4 4.8.4-3.6 3.1 1.1 4.7L8 11.4l-4.2 2.4 1.1-4.7L1.3 6l4.8-.4z"
          fill="currentColor"
          stroke="var(--raised)"
          strokeWidth="0.8"
          strokeLinejoin="round"
        />
      )}
      {category === 'explored' && <circle cx="8" cy="8" r="4.6" fill="none" stroke="currentColor" strokeWidth="2.2" />}
    </svg>
  )
}
