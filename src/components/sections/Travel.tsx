import { useReducedMotion } from 'motion/react'
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { categoryOf, places, placesByCategory } from '../../data/travel'
import { PlaceGlyph } from '../travel/PlaceGlyph'
import { hasWebGL } from '../travel/webgl'
import { Reveal } from '../ui/Reveal'
import { Section } from '../ui/Section'

// The globe (and COBE) load only when the section is about to scroll into view.
const TravelGlobe = lazy(() => import('../travel/TravelGlobe'))

/** Fixed-size stand-in, so the page does not shift when the globe arrives. */
function GlobeSlot({ children }: { children?: React.ReactNode }) {
  return (
    <div className="relative mx-auto flex aspect-square w-full max-w-[42rem] items-center justify-center">{children}</div>
  )
}

export function Travel() {
  const reduceMotion = useReducedMotion() ?? false
  const [selectedId, setSelectedId] = useState(places[0].id)
  const [spinning, setSpinning] = useState(true)
  const [near, setNear] = useState(false)
  const [webgl] = useState(hasWebGL)
  const stageRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = stageRef.current
    if (!el || !webgl) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true)
          observer.disconnect()
        }
      },
      { rootMargin: '600px 0px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [webgl])

  const selected = places.find((place) => place.id === selectedId) ?? places[0]
  const groups = useMemo(() => placesByCategory(), [])
  const autoRotate = spinning && !reduceMotion

  const select = (id: string) => {
    setSelectedId(id)
    setSpinning(false) // choosing a place takes over from the idle spin
  }

  return (
    <Section
      id="beyond"
      label="Personal"
      heading="Beyond the keyboard."
      intro="Nashville is home, I’m proud of my Kurdish roots, and I enjoy exploring the world."
    >
      <Reveal>
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
          <div ref={stageRef} className="lg:col-span-7">
            <GlobeSlot>
              {webgl && near ? (
                <Suspense fallback={null}>
                  <TravelGlobe
                    places={places}
                    selectedId={selectedId}
                    onSelect={select}
                    autoRotate={autoRotate}
                    onReset={() => setSelectedId(places[0].id)}
                    reducedMotion={reduceMotion}
                  />
                </Suspense>
              ) : (
                <p className="max-w-xs text-center text-sm text-balance text-muted" data-testid="globe-fallback">
                  {webgl
                    ? 'Loading the globe…'
                    : 'The interactive globe needs WebGL, which is not available in this browser. The places are listed alongside.'}
                </p>
              )}
            </GlobeSlot>
            {webgl && (
              <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-muted">
                <span>Drag the globe to turn it, pinch or use + and − to zoom, or choose a place.</span>
                {!reduceMotion && (
                  <button
                    type="button"
                    aria-pressed={spinning}
                    onClick={() => setSpinning((value) => !value)}
                    className="rounded-lg border border-line px-3 py-1.5 text-ink transition hover:border-accent"
                  >
                    {spinning ? 'Pause rotation' : 'Resume rotation'}
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <div className="space-y-7">
              {groups.map((group) => (
                <div key={group.category}>
                  <h3 className="font-mono text-xs font-medium tracking-[0.16em] text-muted uppercase">{group.label}</h3>
                  <div className="mt-3 space-y-4">
                    {group.sections.map((section) => (
                      <div key={section.label ?? group.category}>
                        {section.label && <h4 className="mb-2 text-sm text-muted">{section.label}</h4>}
                        <ul className="flex flex-wrap gap-2">
                          {section.places.map((place) => {
                            const active = place.id === selectedId
                            return (
                              <li key={place.id}>
                                <button
                                  type="button"
                                  aria-pressed={active}
                                  onClick={() => select(place.id)}
                                  className={`flex items-start gap-2.5 rounded-xl border px-4 py-2.5 text-left text-sm transition ${
                                    active ? 'border-accent bg-accent/10 text-ink' : 'border-line text-ink hover:border-accent/60'
                                  }`}
                                >
                                  <span className="mt-0.5">
                                    <PlaceGlyph place={place} />
                                  </span>
                                  <span>
                                    <span className="font-medium">{place.name}</span>
                                    <span className="block text-xs text-muted">{place.detail}</span>
                                  </span>
                                </button>
                              </li>
                            )
                          })}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <ul aria-label="Marker key" className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted">
              {(['home', 'family-roots', 'explored'] as const).map((category) => (
                <li key={category} className="flex items-center gap-1.5">
                  <PlaceGlyph place={{ group: category === 'explored' ? 'international' : category }} className="h-3.5 w-3.5" />
                  {category === 'home' ? 'Home' : category === 'family-roots' ? 'Family Roots' : 'Places I’ve Explored'}
                </li>
              ))}
            </ul>
            <p className="mt-5 min-h-[3.25rem] text-sm text-pretty text-muted" aria-live="polite">
              {selected.note ? (
                <>
                  <span className="block text-base font-medium text-ink">{selected.name}</span>
                  {selected.note}
                </>
              ) : categoryOf(selected) === 'home' ? (
                `${selected.name} is home.`
              ) : selected.scope === 'region' ? (
                `${selected.name}: the marker shows the approximate centre of the ${selected.detail === 'Country' ? 'country' : 'state'}, not a specific city.`
              ) : (
                `${selected.name} · ${selected.detail}.`
              )}
            </p>
          </div>
        </div>
      </Reveal>
    </Section>
  )
}
