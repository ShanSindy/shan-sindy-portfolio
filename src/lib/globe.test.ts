import { describe, expect, it } from 'vitest'
import { places } from '../data/travel'
import { anglesFor, clamp, easeInOut, nearestAngle, project } from './globe'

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
