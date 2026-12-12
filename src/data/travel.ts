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

/** Home, heritage (family roots) or a place visited. Travel places are split by area for display. */
export type PlaceGroup = 'home' | 'heritage' | 'united-states' | 'international'
export type PlaceCategory = 'home' | 'heritage' | 'travel'

export const categoryOf = (place: Pick<Place, 'group'>): PlaceCategory =>
  place.group === 'home' ? 'home' : place.group === 'heritage' ? 'heritage' : 'travel'

export interface Place {
  /** Stable slug, used as the element id and in tests. */
  id: string
  /** Name as displayed, in the form the owner prefers. */
  name: string
  /** Short secondary line: state, province or country. */
  detail: string
  /** Shown in place of the usual caption when the place is selected. */
  note?: string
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
  heritage: 'Heritage and family roots',
  'united-states': 'United States',
  international: 'International',
}

const entries: Place[] = [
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
    // Where the owner's parents and family are from: a heritage place, not a trip.
    id: 'zaxo',
    name: 'Zaxo, Kurdistan',
    detail: 'Kurdistan Region, Iraq',
    note: 'My heritage and family roots.',
    lat: 37.1443,
    lng: 42.6872,
    group: 'heritage',
    scope: 'city',
  },
]

const order: PlaceGroup[] = ['home', 'heritage', 'united-states', 'international']
/** Home first, then heritage, then places visited (United States, then international). */
export const places: Place[] = order.flatMap((group) => entries.filter((place) => place.group === group))

/** Every display name, for tests and accessible descriptions. */
export const placeNames = places.map((place) => place.name)

export const home = places.find((place) => place.group === 'home')!

/**
 * Grouped for display: home, heritage, then travel destinations, which are
 * split into the United States and international.
 */
export function placesByCategory(list: readonly Place[] = places) {
  const pick = (group: PlaceGroup) => list.filter((place) => place.group === group)
  return [
    { category: 'home' as const, label: 'Home', sections: [{ label: null, places: pick('home') }] },
    { category: 'heritage' as const, label: 'Heritage', sections: [{ label: null, places: pick('heritage') }] },
    {
      category: 'travel' as const,
      label: 'Travel destinations',
      sections: [
        { label: groupLabels['united-states'], places: pick('united-states') },
        { label: groupLabels.international, places: pick('international') },
      ],
    },
  ]
    .map((entry) => ({ ...entry, sections: entry.sections.filter((section) => section.places.length > 0) }))
    .filter((entry) => entry.sections.length > 0)
}
