import createGlobe, { type Globe } from 'cobe'
import { useEffect, useRef, useState } from 'react'
import { categoryOf, type Place } from '../../data/travel'
import { PlaceGlyph } from './PlaceGlyph'
import { anglesFor, clamp, easeInOut, nearestAngle, project, RADIUS, spread } from '../../lib/globe'
import { useDocumentTheme } from './useDocumentTheme'

type Rgb = [number, number, number]

interface Look {
  dark: number
  baseColor: Rgb
  glowColor: Rgb
  diffuse: number
  mapBrightness: number
  mapBaseBrightness: number
  marker: Rgb
  home: Rgb
  familyRoots: Rgb
}

/** Colours for each theme, matched to the site's accent (#086b66 light, #2de2d0 dark). */
const looks: Record<'light' | 'dark', Look> = {
  light: {
    dark: 0,
    baseColor: [0.86, 0.94, 0.94],
    glowColor: [0.62, 0.82, 0.82],
    diffuse: 1.1,
    mapBrightness: 1.1,
    mapBaseBrightness: 0.04,
    marker: [0.03, 0.42, 0.4],
    home: [0.11, 0.31, 0.85],
    familyRoots: [0.78, 0.52, 0.02],
  },
  dark: {
    dark: 1,
    baseColor: [0.06, 0.16, 0.18],
    glowColor: [0.05, 0.3, 0.3],
    diffuse: 1.4,
    mapBrightness: 8,
    mapBaseBrightness: 0.02,
    marker: [0.18, 0.89, 0.82],
    home: [0.5, 0.69, 1],
    familyRoots: [1, 0.75, 0.15],
  },
}

/** Radians per second of the slow idle spin. */
const SPIN = 0.07
const TURN_MS = 1000
const MAX_TILT = 1.15

export interface TravelGlobeProps {
  places: readonly Place[]
  selectedId: string
  onSelect: (id: string) => void
  /** Slowly spin while idle. Never true with reduced motion. */
  autoRotate: boolean
  reducedMotion: boolean
}

/**
 * The globe: a COBE canvas plus transparent markers laid over it for labels
 * and pointing. COBE only draws when told to, so this component runs its own
 * animation loop, and only while the globe is on screen and something is
 * moving (a turn towards a destination, a drag, or the idle spin).
 */
export default function TravelGlobe({ places, selectedId, onSelect, autoRotate, reducedMotion }: TravelGlobeProps) {
  const theme = useDocumentTheme()
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const markerEls = useRef(new Map<string, HTMLButtonElement>())
  const leaderEls = useRef(new Map<string, SVGLineElement>())
  const [size, setSize] = useState(0)

  // Everything the animation loop reads lives in refs, so frames never re-render React.
  const view = useRef(anglesFor(places[0].lat, places[0].lng))
  const live = useRef({ places, selectedId, autoRotate, reducedMotion, theme, size })
  const controls = useRef<{ kick: () => void; turnTo: (id: string) => void }>({ kick: () => {}, turnTo: () => {} })
  const interacting = useRef({ dragging: false, hovering: false, focused: false })

  useEffect(() => {
    live.current = { places, selectedId, autoRotate, reducedMotion, theme, size }
    controls.current.kick()
  })

  // Follow the container's width.
  useEffect(() => {
    const wrap = wrapRef.current
    if (!wrap) return
    const observer = new ResizeObserver(([entry]) => setSize(Math.round(entry.contentRect.width)))
    observer.observe(wrap)
    return () => observer.disconnect()
  }, [])

  // Create the globe (again when the size or theme changes) and run the loop.
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || size < 80) return
    const look = looks[theme]
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let globe: Globe | null = createGlobe(canvas, {
      devicePixelRatio: dpr,
      width: size,
      height: size,
      phi: view.current.phi,
      theta: view.current.theta,
      dark: look.dark,
      diffuse: look.diffuse,
      mapSamples: size < 360 ? 9000 : 16000,
      mapBrightness: look.mapBrightness,
      mapBaseBrightness: look.mapBaseBrightness,
      baseColor: look.baseColor,
      markerColor: look.marker,
      glowColor: look.glowColor,
      markerElevation: 0.01,
      markers: [],
    })

    let onScreen = false
    let raf = 0
    let last = 0
    type Pose = { phi: number; theta: number }
    let turn: { from: Pose; to: Pose; start: number } | null = null

    const draw = () => {
      const { phi, theta } = view.current
      const state = live.current
      const projected = state.places.map((place) => ({ place, p: project(place.lat, place.lng, phi, theta) }))
      globe?.update({
        phi,
        theta,
        // COBE also draws markers on the far side, faintly; leave those out.
        markers: projected
          .filter(({ p }) => p.visible)
          .map(({ place }) => {
            const selected = place.id === state.selectedId
            const category = categoryOf(place)
            return {
              location: [place.lat, place.lng] as [number, number],
              size: ((category === 'explored' ? 0.045 : 0.06) + (selected ? 0.02 : 0)) ,
              color: category === 'home' ? look.home : category === 'family-roots' ? look.familyRoots : look.marker,
            }
          }),
      })

      // Pointing targets sit over each place. Where places are closer together than a
      // fingertip, the targets are nudged apart (the selected one stays put) and a thin
      // line links each back to its true spot, so every place can be chosen on its own.
      const px = state.size || 1
      const onNear = projected.filter(({ p }) => p.visible)
      const shifted = spread(
        onNear.map(({ place, p }) => ({ id: place.id, x: p.x * px, y: p.y * px })),
        px < 420 ? 24 : 28,
        px * 0.14,
        state.selectedId,
      )
      for (const { place, p } of projected) {
        const el = markerEls.current.get(place.id)
        if (!el) continue
        const at = shifted.get(place.id)
        const x = at ? at.x : p.x * px
        const y = at ? at.y : p.y * px
        el.style.left = `${(x / px) * 100}%`
        el.style.top = `${(y / px) * 100}%`
        el.style.opacity = p.visible ? String(clamp(p.depth * 4, 0, 1)) : '0'
        el.style.pointerEvents = p.visible ? 'auto' : 'none'
        // The selected marker stays on top of any neighbour's pointing area.
        el.style.zIndex = String(Math.round(p.depth * 10) + 10 + (place.id === state.selectedId ? 100 : 0))
        const line = leaderEls.current.get(place.id)
        if (line) {
          const moved = Math.hypot(x - p.x * px, y - p.y * px)
          line.setAttribute('x1', String(p.x * px))
          line.setAttribute('y1', String(p.y * px))
          line.setAttribute('x2', String(x))
          line.setAttribute('y2', String(y))
          line.style.opacity = p.visible && moved > 3 ? '0.7' : '0'
        }
      }
    }

    const idle = () => {
      const state = live.current
      const i = interacting.current
      return state.autoRotate && !state.reducedMotion && !i.dragging && !i.hovering && !i.focused
    }

    const frame = (now: number) => {
      raf = 0
      const dt = Math.min((now - (last || now)) / 1000, 0.1)
      last = now
      if (turn) {
        const t = clamp((now - turn.start) / TURN_MS, 0, 1)
        const e = easeInOut(t)
        view.current.phi = turn.from.phi + (turn.to.phi - turn.from.phi) * e
        view.current.theta = turn.from.theta + (turn.to.theta - turn.from.theta) * e
        if (t >= 1) turn = null
      } else if (idle()) {
        view.current.phi += SPIN * dt
      }
      draw()
      if (onScreen && !document.hidden && (turn || idle())) raf = requestAnimationFrame(frame)
      else last = 0
    }

    const kick = () => {
      if (!onScreen || raf) return
      raf = requestAnimationFrame(frame)
    }

    controls.current = {
      kick: () => {
        draw()
        kick()
      },
      turnTo: (id) => {
        const place = live.current.places.find((p) => p.id === id)
        if (!place) return
        const target = anglesFor(place.lat, place.lng)
        const to = { phi: nearestAngle(view.current.phi, target.phi), theta: target.theta }
        if (live.current.reducedMotion) {
          view.current.phi = to.phi
          view.current.theta = to.theta
          turn = null
          draw()
          return
        }
        turn = { from: { ...view.current }, to, start: performance.now() }
        kick()
      },
    }

    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      if (onScreen) {
        draw()
        kick()
      }
    })
    observer.observe(canvas)
    const onVisibility = () => !document.hidden && kick()
    document.addEventListener('visibilitychange', onVisibility)
    draw()

    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      if (raf) cancelAnimationFrame(raf)
      controls.current = { kick: () => {}, turnTo: () => {} }
      globe?.destroy()
      globe = null
    }
  }, [size, theme])

  // Turn towards a newly selected destination.
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      const place = places.find((p) => p.id === selectedId)
      if (place) Object.assign(view.current, anglesFor(place.lat, place.lng))
      return
    }
    controls.current.turnTo(selectedId)
  }, [selectedId, places])

  // Dragging: sideways turns the globe (all pointers); up and down tilts it (mouse only,
  // because on touch screens vertical movement is left to scroll the page).
  const drag = useRef({ x: 0, y: 0, moved: 0, id: -1 })
  const onPointerDown = (event: React.PointerEvent) => {
    drag.current = { x: event.clientX, y: event.clientY, moved: 0, id: event.pointerId }
    interacting.current.dragging = true
  }
  const onPointerMove = (event: React.PointerEvent) => {
    if (!interacting.current.dragging || event.pointerId !== drag.current.id) return
    const dx = event.clientX - drag.current.x
    const dy = event.clientY - drag.current.y
    drag.current.x = event.clientX
    drag.current.y = event.clientY
    drag.current.moved += Math.abs(dx) + Math.abs(dy)
    if (drag.current.moved > 4 && !event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.setPointerCapture(event.pointerId)
    }
    const radius = RADIUS * live.current.size
    view.current.phi += dx / radius
    if (event.pointerType === 'mouse') {
      view.current.theta = clamp(view.current.theta + dy / radius, -MAX_TILT, MAX_TILT)
    }
    controls.current.kick()
  }
  const endDrag = () => {
    interacting.current.dragging = false
    controls.current.kick()
  }

  return (
    <div
      ref={wrapRef}
      className="relative mx-auto aspect-square w-full max-w-[42rem] cursor-grab touch-pan-y select-none active:cursor-grabbing"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') interacting.current.hovering = true
      }}
      onPointerLeave={() => {
        interacting.current.hovering = false
        controls.current.kick()
      }}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        data-testid="globe-canvas"
        style={{ width: size || '100%', height: size || '100%' }}
        className="absolute inset-0"
      />
      {/* Pointer-only markers over the canvas: the destination list is the accessible control. */}
      <div aria-hidden="true" className="absolute inset-0">
        <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible text-ink">
          {places.map((place) => (
            <line
              key={place.id}
              ref={(el) => {
                if (el) leaderEls.current.set(place.id, el)
                else leaderEls.current.delete(place.id)
              }}
              stroke="currentColor"
              strokeWidth="1"
              opacity="0"
            />
          ))}
        </svg>
        {places.map((place) => {
          const selected = place.id === selectedId
          const category = categoryOf(place)
          const ring = category === 'home' ? 'border-place-home' : category === 'family-roots' ? 'border-place-roots' : 'border-accent'
          return (
            <button
              key={place.id}
              ref={(el) => {
                if (el) markerEls.current.set(place.id, el)
                else markerEls.current.delete(place.id)
              }}
              type="button"
              tabIndex={-1}
              data-place={place.id}
              data-category={category}
              onClick={() => {
                if (drag.current.moved <= 4) onSelect(place.id)
              }}
              className="group absolute -translate-x-1/2 -translate-y-1/2 rounded-full p-1.5 opacity-0"
              style={{ left: '50%', top: '50%' }}
            >
              {/* Home and family roots always show their shape (house, star); places explored show a ring when chosen. */}
              <span
                className={`relative flex h-5 w-5 items-center justify-center rounded-full border-2 bg-raised/80 transition ${ring} ${
                  selected
                    ? 'scale-110 opacity-100'
                    : category === 'explored'
                      ? 'scale-75 opacity-80 group-hover:scale-100 group-hover:opacity-100'
                      : 'scale-90 opacity-95 group-hover:scale-100'
                }`}
              >
                {category !== 'explored' && <PlaceGlyph place={place} className="h-3 w-3" />}
              </span>
              <span
                className={`pointer-events-none absolute bottom-full left-1/2 mb-1 -translate-x-1/2 rounded-md border border-line bg-raised/95 px-2 py-1 text-xs font-medium whitespace-nowrap text-ink shadow-sm transition ${
                  selected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                }`}
              >
                {category === 'home' ? `${place.name} · home` : category === 'family-roots' ? `${place.name} · family roots` : place.name}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
