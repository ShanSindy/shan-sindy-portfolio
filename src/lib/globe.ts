/**
 * Geometry for the travel globe. The globe itself is drawn by COBE; these
 * functions work out where a place appears on it (for labels and click
 * targets) and how to turn the globe to face a place. The conventions were
 * measured against COBE 2.2's own marker anchors (see globe.test.ts):
 * the point facing the viewer is at longitude 3π/2 − phi and latitude theta,
 * and the sphere's radius is 0.425 of the canvas size at scale 1.
 */

export const TAU = Math.PI * 2
const DEG = Math.PI / 180

/** Sphere radius as a fraction of the canvas width at scale 1. */
export const RADIUS = 0.425

export interface Projected {
  /** 0 to 1 across the canvas, left to right. */
  x: number
  /** 0 to 1 down the canvas, top to bottom. */
  y: number
  /** True when the point is on the side of the globe facing the viewer. */
  visible: boolean
  /** Distance in front of the globe's centre plane, -1 (far side) to 1 (facing). */
  depth: number
}

/** Where a latitude/longitude (degrees) appears for the given rotation (radians). */
export function project(lat: number, lng: number, phi: number, theta: number, scale = 1): Projected {
  const la = lat * DEG
  const d = lng * DEG - (1.5 * Math.PI - phi)
  const cosLa = Math.cos(la)
  const x = cosLa * Math.sin(d)
  const y = Math.sin(la) * Math.cos(theta) - cosLa * Math.cos(d) * Math.sin(theta)
  const depth = Math.sin(la) * Math.sin(theta) + cosLa * Math.cos(d) * Math.cos(theta)
  return { x: 0.5 + RADIUS * scale * x, y: 0.5 - RADIUS * scale * y, visible: depth > 0.02, depth }
}

/** The rotation that puts a latitude/longitude (degrees) at the centre of the globe. */
export function anglesFor(lat: number, lng: number): { phi: number; theta: number } {
  return { phi: 1.5 * Math.PI - lng * DEG, theta: lat * DEG }
}

/** `target` expressed as the equivalent angle nearest to `from`, so turning takes the short way round. */
export function nearestAngle(from: number, target: number): number {
  const delta = ((((target - from) % TAU) + TAU + Math.PI) % TAU) - Math.PI
  return from + delta
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

/** Ease-in-out used when turning towards a destination. */
export function easeInOut(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

export interface Point {
  id: string
  x: number
  y: number
}

/**
 * Nudges points apart so that each can be pointed at individually, when real
 * places sit closer together than a fingertip (New York City and Newark, or
 * Osaka, Kyoto and Nara). `pinnedId`'s point never moves; the others move away
 * from it and from each other until they are at least `minDistance` apart,
 * by no more than `maxShift` from where they truly are. Returns new positions
 * for every id; the input is not changed.
 */
export function spread(points: readonly Point[], minDistance: number, maxShift: number, pinnedId?: string): Map<string, { x: number; y: number }> {
  const moved = points.map((p) => ({ ...p }))
  for (let pass = 0; pass < 60; pass++) {
    let settled = true
    for (let i = 0; i < moved.length; i++) {
      for (let j = i + 1; j < moved.length; j++) {
        const a = moved[i]
        const b = moved[j]
        let dx = b.x - a.x
        let dy = b.y - a.y
        let distance = Math.hypot(dx, dy)
        if (distance >= minDistance) continue
        settled = false
        if (distance < 0.01) {
          // Same spot: fan out in a direction that differs for each pair.
          const angle = (i * 2.399963 + j) % TAU
          dx = Math.cos(angle)
          dy = Math.sin(angle)
          distance = 1
        }
        const push = (minDistance - Math.hypot(dx, dy)) / (a.id === pinnedId || b.id === pinnedId ? 1 : 2) + 0.01
        const ux = dx / distance
        const uy = dy / distance
        if (a.id !== pinnedId) {
          a.x -= ux * push
          a.y -= uy * push
        }
        if (b.id !== pinnedId) {
          b.x += ux * push
          b.y += uy * push
        }
      }
    }
    if (settled) break
  }
  const result = new Map<string, { x: number; y: number }>()
  moved.forEach((p, index) => {
    const origin = points[index]
    const shiftX = p.x - origin.x
    const shiftY = p.y - origin.y
    const shift = Math.hypot(shiftX, shiftY)
    const k = shift > maxShift ? maxShift / shift : 1
    result.set(p.id, { x: origin.x + shiftX * k, y: origin.y + shiftY * k })
  })
  return result
}

/* ---------------------------------------------------------------------------
   Zoom
   COBE draws land as dots at fixed positions on the sphere (a Fibonacci
   lattice) sampled from a 1024 x 512 land mask. Zooming the camera (its
   `scale`) magnifies those dots, so the lattice has to be made denser in
   proportion to the area it covers, or the map turns into big, coarse dots.
   Above roughly 150,000 samples the shader's float precision runs out and the
   land mask is sampled in the wrong places (measured: 256,000 samples at 3x
   drop Japan from the map), so the sample count is capped, which in turn
   bounds a useful zoom to 4x (about 9 px between dots, as against 6 px at 1x).
--------------------------------------------------------------------------- */

export const MIN_ZOOM = 1
export const MAX_ZOOM = 4
/** The zoom levels the buttons step through. */
export const ZOOM_LEVELS = [1, 1.6, 2.5, 4] as const
/** Most land dots COBE can place correctly (see above). */
export const MAX_MAP_SAMPLES = 144_000

/** The next level up or down from `current` (which a pinch can leave between levels). */
export function stepZoom(current: number, direction: 'in' | 'out'): number {
  const levels = ZOOM_LEVELS
  if (direction === 'in') return levels.find((level) => level > current + 0.01) ?? MAX_ZOOM
  return [...levels].reverse().find((level) => level < current - 0.01) ?? MIN_ZOOM
}

export const clampZoom = (zoom: number) => clamp(zoom, MIN_ZOOM, MAX_ZOOM)

/** Land-dot count that keeps dot spacing steady on screen as the camera zooms. */
export function mapSamplesFor(scale: number, baseSamples: number): number {
  return Math.min(MAX_MAP_SAMPLES, Math.round(baseSamples * scale * scale))
}
