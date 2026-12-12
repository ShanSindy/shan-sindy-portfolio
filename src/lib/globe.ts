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
