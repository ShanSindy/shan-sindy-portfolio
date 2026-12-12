/**
 * Places shown on the travel globe. Edit this list to add a destination: add
 * one entry and everything else (list, markers, labels, orientation) follows.
 *
 * Only the names below are published: no dates, addresses, hotels or routes.
 * Coordinates are public reference points (GeoNames / Wikipedia):
 *  - a city: the city centre;
 *  - a state or country: an approximate geographic centre, because no specific
 *    city was visited or named. Do not replace these with cities.
 */

export type PlaceGroup = 'home' | 'united-states' | 'international'

export interface Place {
  /** Stable slug, used as the element id and in tests. */
  id: string
  /** Name as displayed, in the form the owner prefers. */
  name: string
  /** Short secondary line: state, province or country. */
  detail: string
  /** Decimal degrees, north positive. */
  lat: number
  /** Decimal degrees, east positive. */
  lng: number
  group: PlaceGroup
  /** What the marker stands for. A "region" marker is an approximate centre, not a place visited. */
  scope: 'city' | 'region'
}

export const groupLabels: Record<PlaceGroup, string> = {
  home: 'Home',
  'united-states': 'United States',
  international: 'International',
}

export const places: Place[] = [
  {
    id: 'nashville',
    name: 'Nashville',
    detail: 'Tennessee, United States',
    lat: 36.1627,
    lng: -86.7816,
    group: 'home',
    scope: 'city',
  },
  {
    id: 'new-york-city',
    name: 'New York City',
    detail: 'New York',
    lat: 40.7128,
    lng: -74.006,
    group: 'united-states',
    scope: 'city',
  },
  { id: 'ohio', name: 'Ohio', detail: 'United States', lat: 40.29, lng: -82.79, group: 'united-states', scope: 'region' },
  {
    id: 'atlanta',
    name: 'Atlanta',
    detail: 'Georgia',
    lat: 33.749,
    lng: -84.388,
    group: 'united-states',
    scope: 'city',
  },
  {
    id: 'toronto',
    name: 'Toronto',
    detail: 'Canada',
    lat: 43.6532,
    lng: -79.3832,
    group: 'international',
    scope: 'city',
  },
  {
    // Provisionally read as Niagara Falls (Ontario side).
    id: 'niagara-falls',
    name: 'Niagara Falls',
    detail: 'Canada',
    lat: 43.0896,
    lng: -79.0849,
    group: 'international',
    scope: 'city',
  },
  { id: 'japan', name: 'Japan', detail: 'Country', lat: 36.2048, lng: 138.2529, group: 'international', scope: 'region' },
  {
    id: 'dominican-republic',
    name: 'Dominican Republic',
    detail: 'Country',
    lat: 18.7357,
    lng: -70.1627,
    group: 'international',
    scope: 'region',
  },
  {
    // Zakho, in the Kurdistan Region of Iraq; displayed as the owner prefers.
    id: 'zaxo',
    name: 'Zaxo, Kurdistan',
    detail: 'Kurdistan Region, Iraq',
    lat: 37.1443,
    lng: 42.6872,
    group: 'international',
    scope: 'city',
  },
]

/** Every display name, for tests and accessible descriptions. */
export const placeNames = places.map((place) => place.name)

export const home = places.find((place) => place.group === 'home')!

/** Grouped for display, in the order home, United States, international. */
export function placesByGroup(list: readonly Place[] = places): { group: PlaceGroup; label: string; places: Place[] }[] {
  return (['home', 'united-states', 'international'] as const)
    .map((group) => ({ group, label: groupLabels[group], places: list.filter((place) => place.group === group) }))
    .filter((entry) => entry.places.length > 0)
}
