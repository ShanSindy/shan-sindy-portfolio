import { describe, expect, it } from 'vitest'
import { places } from '../data/travel'
import { anglesFor, clamp, clampZoom, easeInOut, MAX_MAP_SAMPLES, MAX_ZOOM, mapSamplesFor, MIN_ZOOM, nearestAngle, project, spread, stepZoom } from './globe'

describe('project', () => {
  // Reference positions read from COBE 2.2's own marker anchors (percent of a
  // 400px canvas), so the labels land on the markers COBE draws.
  const cobe: { lat: number; lng: number; phi: number; theta: number; x: number; y: number }[] = [
    { lat: 0, lng: 0, phi: 0, theta: 0, x: 92.5, y: 50 },
    { lat: 20, lng: 0, phi: 0, theta: 0, x: 89.9369, y: 35.4641 },
    { lat: 36.16, lng: -86.78, phi: 0, theta: 0, x: 51.9274, y: 24.9232 },
    { lat: 35, lng: 139, phi: 0, theta: 0, x: 23.7256, y: 25.623 },
    { lat: 0, lng: 20, phi: 4.7124, theta: 0.2, x: 64.5359, y: 57.9342 },
    { lat: 40, lng: -74, phi: 1, theta: 0.3, x: 81.183, y: 26.6671 },
    { lat: -30, lng: 60, phi: 2, theta: -0.4, x: 13.3578, y: 70.9235 },
  ]
  it.each(cobe)('matches COBE for ($lat, $lng) at phi $phi, theta $theta', ({ lat, lng, phi, theta, x, y }) => {
    const p = project(lat, lng, phi, theta)
    expect(p.x * 100).toBeCloseTo(x, 1)
    expect(p.y * 100).toBeCloseTo(y, 1)
  })

  // Positions COBE reports when the camera is zoomed (scale 2.5, 4 and 1.6), as percentages of the canvas.
  const zoomed: { lat: number; lng: number; phi: number; theta: number; scale: number; x: number; y: number }[] = [
    { lat: 0, lng: 5, phi: 4.7124, theta: 0.2, scale: 2.5, x: 59.2615, y: 71.0283 },
    { lat: 8, lng: 8, phi: 4.7124, theta: 0.2, scale: 2.5, x: 64.6444, y: 56.2073 },
    { lat: 5, lng: 0, phi: 1, theta: 0.3, scale: 4, x: 141.502, y: -6.26804 },
    { lat: -4, lng: 3, phi: 1, theta: 0.3, scale: 4, x: 134.034, y: 17.7984 },
    { lat: 8, lng: 8, phi: 4.9124, theta: 0.6, scale: 1.6, x: 72.4327, y: 78.0394 },
  ]
  it.each(zoomed)('matches COBE at zoom $scale for ($lat, $lng)', ({ lat, lng, phi, theta, scale, x, y }) => {
    const p = project(lat, lng, phi, theta, scale)
    expect(p.x * 100).toBeCloseTo(x, 1)
    expect(p.y * 100).toBeCloseTo(y, 1)
  })

  it('reports the far side as not visible', () => {
    expect(project(0, 180, 1.5 * Math.PI, 0).visible).toBe(false)
    expect(project(0, 0, 1.5 * Math.PI, 0).visible).toBe(true)
  })
})

describe('anglesFor', () => {
  it.each(places)('puts $name at the centre of the globe', (place) => {
    const { phi, theta } = anglesFor(place.lat, place.lng)
    const p = project(place.lat, place.lng, phi, theta)
    expect(p.x).toBeCloseTo(0.5, 6)
    expect(p.y).toBeCloseTo(0.5, 6)
    expect(p.visible).toBe(true)
  })
})

describe('nearestAngle', () => {
  it('turns the short way round', () => {
    expect(nearestAngle(0.1, 2 * Math.PI - 0.1)).toBeCloseTo(-0.1)
    expect(nearestAngle(6, 0.2)).toBeCloseTo(0.2 + 2 * Math.PI)
    expect(nearestAngle(1, 1.5)).toBeCloseTo(1.5)
  })
})

describe('helpers', () => {
  it('clamps and eases between 0 and 1', () => {
    expect(clamp(5, 0, 1)).toBe(1)
    expect(clamp(-5, 0, 1)).toBe(0)
    expect(easeInOut(0)).toBe(0)
    expect(easeInOut(1)).toBe(1)
    expect(easeInOut(0.5)).toBeCloseTo(0.5)
  })
})

describe('spread', () => {
  const distance = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y)

  it('leaves points that are far enough apart where they are', () => {
    const result = spread([{ id: 'a', x: 0, y: 0 }, { id: 'b', x: 100, y: 0 }], 24, 40)
    expect(result.get('a')).toEqual({ x: 0, y: 0 })
    expect(result.get('b')).toEqual({ x: 100, y: 0 })
  })

  it('separates nearly coincident points so each can be pointed at', () => {
    const points = [
      { id: 'nyc', x: 200, y: 100 },
      { id: 'newark', x: 201, y: 101 },
      { id: 'other', x: 203, y: 99 },
    ]
    const result = spread(points, 24, 60)
    for (const [a, b] of [['nyc', 'newark'], ['nyc', 'other'], ['newark', 'other']] as const) {
      expect(distance(result.get(a)!, result.get(b)!)).toBeGreaterThanOrEqual(23)
    }
  })

  it('keeps the pinned point exactly where it is and never moves anything beyond the limit', () => {
    const points = [
      { id: 'a', x: 50, y: 50 },
      { id: 'b', x: 50, y: 50 },
      { id: 'c', x: 51, y: 50 },
    ]
    const result = spread(points, 24, 30, 'b')
    expect(result.get('b')).toEqual({ x: 50, y: 50 })
    for (const p of points) expect(distance(result.get(p.id)!, p)).toBeLessThanOrEqual(30.0001)
  })
})

describe('zoom', () => {
  it('steps through the levels and stops at the limits', () => {
    expect(stepZoom(1, 'in')).toBe(1.6)
    expect(stepZoom(1.6, 'in')).toBe(2.5)
    expect(stepZoom(2.5, 'in')).toBe(4)
    expect(stepZoom(4, 'in')).toBe(MAX_ZOOM)
    expect(stepZoom(4, 'out')).toBe(2.5)
    expect(stepZoom(1.6, 'out')).toBe(1)
    expect(stepZoom(1, 'out')).toBe(MIN_ZOOM)
  })

  it('moves to the next level from a value a pinch left between levels', () => {
    expect(stepZoom(2, 'in')).toBe(2.5)
    expect(stepZoom(2, 'out')).toBe(1.6)
    expect(stepZoom(3.9, 'out')).toBe(2.5)
  })

  it('clamps zoom into range', () => {
    expect(clampZoom(0.2)).toBe(1)
    expect(clampZoom(9)).toBe(4)
    expect(clampZoom(2.2)).toBe(2.2)
  })

  it('keeps dot spacing steady by raising the land-dot count with the area, up to a safe cap', () => {
    expect(mapSamplesFor(1, 16000)).toBe(16000)
    expect(mapSamplesFor(2, 16000)).toBe(64000)
    expect(mapSamplesFor(3, 16000)).toBe(144000)
    expect(mapSamplesFor(4, 16000)).toBe(MAX_MAP_SAMPLES)
    expect(mapSamplesFor(4, 9000)).toBe(MAX_MAP_SAMPLES)
    expect(mapSamplesFor(2, 9000)).toBe(36000)
    expect(MAX_MAP_SAMPLES).toBeLessThan(200_000)
  })
})
