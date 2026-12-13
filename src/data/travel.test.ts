import { describe, expect, it } from 'vitest'
import { categoryOf, home, placeNames, places, placesByCategory } from './travel'

describe('travel places', () => {
  it('lists exactly the confirmed places, with the preferred display names', () => {
    expect(places.map((place) => place.name)).toEqual([
      'Nashville',
      'Zaxo, Kurdistan',
      'New York City',
      'Newark',
      'Atlanta',
      'Sugar Mountain',
      'Gatlinburg',
      'Toronto',
      'Niagara Falls',
      'Osaka',
      'Kyoto',
      'Nara',
      'Tokyo',
      'Dominican Republic',
    ])
  })

  it('has no Ohio and no generic Japan marker', () => {
    const names = places.map((place) => place.name.toLowerCase())
    expect(names).not.toContain('ohio')
    expect(names).not.toContain('japan')
    expect(places.some((place) => place.id === 'ohio' || place.id === 'japan')).toBe(false)
  })

  it('has one home, which is Nashville and is not an explored place', () => {
    expect(places.filter((place) => categoryOf(place) === 'home')).toEqual([home])
    expect(home.name).toBe('Nashville')
    expect(places.filter((place) => categoryOf(place) === 'explored').map((place) => place.id)).not.toContain('nashville')
  })

  it('treats Zaxo, Kurdistan as family roots, not as a trip', () => {
    const roots = places.filter((place) => categoryOf(place) === 'family-roots')
    expect(roots).toHaveLength(1)
    expect(roots[0]).toMatchObject({ id: 'zaxo', name: 'Zaxo, Kurdistan', note: 'Where my family comes from.' })
    expect(places.filter((place) => categoryOf(place) === 'explored').map((place) => place.name)).not.toContain('Zaxo, Kurdistan')
  })

  it('groups the places explored as the owner listed them', () => {
    const explored = placesByCategory().find((entry) => entry.category === 'explored')!
    expect(explored.label).toBe('Places I’ve Explored')
    const byArea = Object.fromEntries(explored.sections.map((section) => [section.label, section.places.map((place) => place.name)]))
    expect(byArea['United States']).toEqual(['New York City', 'Newark', 'Atlanta', 'Sugar Mountain', 'Gatlinburg'])
    expect(byArea.International).toEqual(['Toronto', 'Niagara Falls', 'Osaka', 'Kyoto', 'Nara', 'Tokyo', 'Dominican Republic'])
  })

  it('orders the display home, family roots, then places explored', () => {
    expect(placesByCategory().map((entry) => entry.label)).toEqual(['Home', 'Family Roots', 'Places I’ve Explored'])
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

  it('puts each place where it really is', () => {
    const at = (id: string) => places.find((place) => place.id === id)!
    const near = (id: string, lat: number, lng: number) => {
      expect(at(id).lat).toBeCloseTo(lat, 1)
      expect(at(id).lng).toBeCloseTo(lng, 1)
    }
    near('nashville', 36.16, -86.78)
    near('new-york-city', 40.71, -74.0)
    near('newark', 40.74, -74.17) // Newark, New Jersey (not Newark, Delaware or Ohio)
    near('atlanta', 33.75, -84.39)
    near('sugar-mountain', 36.13, -81.86) // Sugar Mountain, North Carolina
    near('gatlinburg', 35.71, -83.52) // Gatlinburg, Tennessee
    near('toronto', 43.65, -79.38)
    near('niagara-falls', 43.09, -79.08)
    near('osaka', 34.69, 135.5)
    near('kyoto', 35.01, 135.77)
    near('nara', 34.69, 135.8)
    near('tokyo', 35.68, 139.65)
    near('dominican-republic', 18.74, -70.16)
    near('zaxo', 37.14, 42.69) // Zakho, Kurdistan Region of Iraq, near the Turkish border
  })

  it('keeps close cities as separate places', () => {
    const at = (id: string) => places.find((place) => place.id === id)!
    expect(at('osaka').lng).not.toBe(at('kyoto').lng)
    expect(at('new-york-city').lat).not.toBe(at('newark').lat)
  })

  it('marks only the Dominican Republic as a country-level marker', () => {
    expect(places.filter((place) => place.scope === 'region').map((place) => place.name)).toEqual(['Dominican Republic'])
  })

  it('names no clubs, hobbies, personal details or removed places', () => {
    const text = JSON.stringify(places).toLowerCase()
    // Nothing is claimed about birthplace, citizenship, religion, politics or other family details.
    for (const banned of ['born', 'birth', 'citizen', 'relig', 'politic', 'mother', 'father', 'parents', 'heritage', 'ohio', 'columbus', 'madrid', 'chelsea', 'soccer', 'football', 'fitness', 'workout', 'santo domingo']) {
      expect(text).not.toContain(banned)
    }
    expect(placeNames).toHaveLength(places.length)
  })

  describe('destination formatting', () => {
    const explored = () => placesByCategory().find((entry) => entry.category === 'explored')!
    const section = (label: string) => explored().sections.find((entry) => entry.label === label)!.places

    it('shows United States places by state only, since the heading already names the country', () => {
      expect(section('United States').map((place) => [place.name, place.detail])).toEqual([
        ['New York City', 'New York'],
        ['Newark', 'New Jersey'],
        ['Atlanta', 'Georgia'],
        ['Sugar Mountain', 'North Carolina'],
        ['Gatlinburg', 'Tennessee'],
      ])
      for (const place of section('United States')) expect(place.detail).not.toMatch(/united states|usa|u\.s\./i)
    })

    it('shows international places by country, with no state or region prefix', () => {
      for (const place of section('International')) {
        expect(place.detail, place.name).not.toContain(',')
        expect(place.detail === place.country || place.detail === 'Country', place.name).toBe(true)
      }
    })

    it('keeps the full country as metadata and shows details without stray punctuation or spacing', () => {
      for (const place of places) {
        expect(place.country, place.name).toBeTruthy()
        expect(place.detail, place.name).toBe(place.detail.trim())
        expect(place.detail, place.name).not.toMatch(/[.,;:]$|\s{2,}/)
        expect(place.name, place.name).toBe(place.name.trim())
      }
      expect(places.filter((place) => place.group === 'united-states').every((place) => place.country === 'United States')).toBe(true)
    })

    it('does not repeat a place name in its own detail', () => {
      for (const place of places) expect(place.detail.toLowerCase(), place.name).not.toBe(place.name.toLowerCase())
    })
  })
})
