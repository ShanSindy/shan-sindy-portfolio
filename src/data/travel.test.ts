import { describe, expect, it } from 'vitest'
import { home, placeNames, places, placesByGroup } from './travel'

describe('travel places', () => {
  it('lists exactly the confirmed destinations, with the preferred display names', () => {
    expect(places.map((place) => place.name)).toEqual([
      'Nashville',
      'New York City',
      'Ohio',
      'Atlanta',
      'Toronto',
      'Niagara Falls',
      'Japan',
      'Dominican Republic',
      'Zaxo, Kurdistan',
    ])
  })

  it('has one home, which is Nashville and is not a travel destination', () => {
    expect(places.filter((place) => place.group === 'home')).toEqual([home])
    expect(home.name).toBe('Nashville')
    const destinations = placesByGroup().filter((entry) => entry.group !== 'home').flatMap((entry) => entry.places)
    expect(destinations).toHaveLength(places.length - 1)
    expect(destinations.map((place) => place.id)).not.toContain('nashville')
  })

  it('groups destinations as the owner described them', () => {
    const byGroup = Object.fromEntries(placesByGroup().map((entry) => [entry.group, entry.places.map((place) => place.name)]))
    expect(byGroup['united-states']).toEqual(['New York City', 'Ohio', 'Atlanta'])
    expect(byGroup.international).toEqual(['Toronto', 'Niagara Falls', 'Japan', 'Dominican Republic', 'Zaxo, Kurdistan'])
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
    for (const banned of ['madrid', 'chelsea', 'soccer', 'football', 'fitness', 'workout', 'columbus', 'tokyo', 'santo domingo']) {
      expect(text).not.toContain(banned)
    }
    expect(placeNames).toHaveLength(places.length)
  })
})
