import { describe, expect, it } from 'vitest'
import { categoryOf, home, placeNames, places, placesByCategory } from './travel'

describe('travel places', () => {
  it('lists exactly the confirmed destinations, with the preferred display names', () => {
    expect(places.map((place) => place.name)).toEqual([
      'Nashville',
      'Zaxo, Kurdistan',
      'New York City',
      'Ohio',
      'Atlanta',
      'Toronto',
      'Niagara Falls',
      'Japan',
      'Dominican Republic',
    ])
  })

  it('has one home, which is Nashville and is not a travel destination', () => {
    expect(places.filter((place) => categoryOf(place) === 'home')).toEqual([home])
    expect(home.name).toBe('Nashville')
    const travel = places.filter((place) => categoryOf(place) === 'travel')
    expect(travel.map((place) => place.id)).not.toContain('nashville')
  })

  it('treats Zaxo, Kurdistan as heritage and family roots, not as a trip', () => {
    const heritage = places.filter((place) => categoryOf(place) === 'heritage')
    expect(heritage).toHaveLength(1)
    expect(heritage[0]).toMatchObject({ id: 'zaxo', name: 'Zaxo, Kurdistan', note: 'My heritage and family roots.' })
    expect(places.filter((place) => categoryOf(place) === 'travel').map((place) => place.name)).not.toContain('Zaxo, Kurdistan')
  })

  it('keeps every confirmed travel destination, grouped as the owner described them', () => {
    const travel = placesByCategory().find((entry) => entry.category === 'travel')!
    const byArea = Object.fromEntries(travel.sections.map((section) => [section.label, section.places.map((place) => place.name)]))
    expect(byArea['United States']).toEqual(['New York City', 'Ohio', 'Atlanta'])
    expect(byArea.International).toEqual(['Toronto', 'Niagara Falls', 'Japan', 'Dominican Republic'])
  })

  it('orders the display home, heritage, then travel destinations', () => {
    expect(placesByCategory().map((entry) => entry.label)).toEqual(['Home', 'Heritage', 'Travel destinations'])
  })

  it('has unique ids and valid coordinates', () => {
    expect(new Set(places.map((place) => place.id)).size).toBe(places.length)
    for (const { lat, lng } of places) {
      expect(lat).toBeGreaterThanOrEqual(-90)
      expect(lat).toBeLessThanOrEqual(90)
      expect(lng).toBeGreaterThanOrEqual(-180)
      expect(lng).toBeLessThanOrEqual(180)
    }
  })

  it('puts each place in the right part of the world', () => {
    const at = (id: string) => places.find((place) => place.id === id)!
    expect(at('nashville')).toMatchObject({ lat: expect.closeTo(36.16, 1), lng: expect.closeTo(-86.78, 1) })
    expect(at('toronto').lat).toBeGreaterThan(43)
    expect(at('niagara-falls').lat).toBeLessThan(at('toronto').lat)
    expect(at('japan').lng).toBeGreaterThan(129)
    expect(at('japan').lng).toBeLessThan(146)
    expect(at('dominican-republic').lat).toBeGreaterThan(17.5)
    expect(at('dominican-republic').lat).toBeLessThan(20)
    // Zakho, Kurdistan Region of Iraq: near the Turkish border.
    expect(at('zaxo').lat).toBeCloseTo(37.14, 1)
    expect(at('zaxo').lng).toBeCloseTo(42.69, 1)
  })

  it('marks states and countries as regions, not as cities visited', () => {
    expect(places.filter((place) => place.scope === 'region').map((place) => place.name)).toEqual([
      'Ohio',
      'Japan',
      'Dominican Republic',
    ])
  })

  it('names no clubs or hobbies and no places beyond the list', () => {
    const text = JSON.stringify(places).toLowerCase()
    // Nothing is claimed about birthplace, citizenship, religion, politics or other family details.
    for (const banned of ['born', 'birth', 'citizen', 'relig', 'politic', 'mother', 'father', 'parents', 'madrid', 'chelsea', 'soccer', 'football', 'fitness', 'workout', 'columbus', 'tokyo', 'santo domingo']) {
      expect(text).not.toContain(banned)
    }
    expect(placeNames).toHaveLength(places.length)
  })
})
