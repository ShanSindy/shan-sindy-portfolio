/**
 * Places shown on the travel globe. Edit this list to add a destination: add
 * one entry and everything else (list, markers, labels, orientation) follows.
 *
 * Only the names below are published: no dates, addresses, hotels or routes.
 * Coordinates are public reference points (GeoNames / Wikipedia):
 *  - a city: the city centre;
 *  - a country: an approximate geographic centre, used only where no specific
 *    city was named. Do not replace that with a city.
 */

/** Home, family roots, or a place explored. Explored places are split by area for display. */
export type PlaceGroup = 'home' | 'family-roots' | 'united-states' | 'international'
export type PlaceCategory = 'home' | 'family-roots' | 'explored'

export const categoryOf = (place: Pick<Place, 'group'>): PlaceCategory =>
  place.group === 'home' ? 'home' : place.group === 'family-roots' ? 'family-roots' : 'explored'

export interface Place {
  /** Stable slug, used as the element id and in tests. */
  id: string
  /** Name as displayed, in the form the owner prefers. */
  name: string
  /**
   * Short secondary line as displayed. The group heading already names the country for United
   * States places, so they show the state only; international places show the country.
   */
  detail: string
  /** Full geographic metadata, kept for accessibility text and tests; not shown where a heading implies it. */
  country: string
  /** Shown in place of the usual caption when the place is selected. */
  note?: string
  /** Decimal degrees, north positive. */
  lat: number
  /** Decimal degrees, east positive. */
  lng: number
  group: PlaceGroup
  /** What the marker stands for. A "region" marker is an approximate centre, not a city. */
  scope: 'city' | 'region'
}

export const groupLabels: Record<PlaceGroup, string> = {
  home: 'Home',
  'family-roots': 'Family Roots',
  'united-states': 'United States',
  international: 'International',
}

const entries: Place[] = [
  { id: 'nashville', name: 'Nashville', detail: 'Tennessee, United States', country: 'United States', lat: 36.1627, lng: -86.7816, group: 'home', scope: 'city' },
  {
    // Zakho, in the Kurdistan Region of Iraq; displayed as the owner prefers.
    // Where the owner's family comes from: family roots, not a trip.
    id: 'zaxo',
    name: 'Zaxo, Kurdistan',
    detail: 'Kurdistan Region, Iraq',
    country: 'Iraq',
    note: 'Where my family comes from.',
    lat: 37.1443,
    lng: 42.6872,
    group: 'family-roots',
    scope: 'city',
  },
  { id: 'new-york-city', name: 'New York City', detail: 'New York', country: 'United States', lat: 40.7128, lng: -74.006, group: 'united-states', scope: 'city' },
  { id: 'newark', name: 'Newark', detail: 'New Jersey', country: 'United States', lat: 40.7357, lng: -74.1724, group: 'united-states', scope: 'city' },
  { id: 'atlanta', name: 'Atlanta', detail: 'Georgia', country: 'United States', lat: 33.749, lng: -84.388, group: 'united-states', scope: 'city' },
  {
    // Sugar Mountain village, Avery County (Wikipedia / GeoNames reference point).
    id: 'sugar-mountain',
    name: 'Sugar Mountain',
    detail: 'North Carolina',
    country: 'United States',
    lat: 36.1264,
    lng: -81.8647,
    group: 'united-states',
    scope: 'city',
  },
  {
    // Gatlinburg city (Wikipedia / GeoNames reference point).
    id: 'gatlinburg',
    name: 'Gatlinburg',
    detail: 'Tennessee',
    country: 'United States',
    lat: 35.7144,
    lng: -83.5247,
    group: 'united-states',
    scope: 'city',
  },
  { id: 'toronto', name: 'Toronto', detail: 'Canada', country: 'Canada', lat: 43.6532, lng: -79.3832, group: 'international', scope: 'city' },
  {
    // Provisionally read as Niagara Falls (Ontario side).
    id: 'niagara-falls',
    name: 'Niagara Falls',
    detail: 'Canada',
    country: 'Canada',
    lat: 43.0896,
    lng: -79.0849,
    group: 'international',
    scope: 'city',
  },
  { id: 'osaka', name: 'Osaka', detail: 'Japan', country: 'Japan', lat: 34.6937, lng: 135.5023, group: 'international', scope: 'city' },
  { id: 'kyoto', name: 'Kyoto', detail: 'Japan', country: 'Japan', lat: 35.0116, lng: 135.7681, group: 'international', scope: 'city' },
  { id: 'nara', name: 'Nara', detail: 'Japan', country: 'Japan', lat: 34.6851, lng: 135.8049, group: 'international', scope: 'city' },
  { id: 'tokyo', name: 'Tokyo', detail: 'Japan', country: 'Japan', lat: 35.6762, lng: 139.6503, group: 'international', scope: 'city' },
  {
    id: 'dominican-republic',
    name: 'Dominican Republic',
    detail: 'Country',
    country: 'Dominican Republic',
    lat: 18.7357,
    lng: -70.1627,
    group: 'international',
    scope: 'region',
  },
]

const order: PlaceGroup[] = ['home', 'family-roots', 'united-states', 'international']
/** Home first, then family roots, then places explored (United States, then international). */
export const places: Place[] = order.flatMap((group) => entries.filter((place) => place.group === group))

/** Every display name, for tests and accessible descriptions. */
export const placeNames = places.map((place) => place.name)

export const home = places.find((place) => place.group === 'home')!

/**
 * Grouped for display: home, family roots, then places explored, which are
 * split into the United States and international.
 */
export function placesByCategory(list: readonly Place[] = places) {
  const pick = (group: PlaceGroup) => list.filter((place) => place.group === group)
  return [
    { category: 'home' as const, label: 'Home', sections: [{ label: null, places: pick('home') }] },
    { category: 'family-roots' as const, label: 'Family Roots', sections: [{ label: null, places: pick('family-roots') }] },
    {
      category: 'explored' as const,
      label: 'Places I’ve Explored',
      sections: [
        { label: groupLabels['united-states'], places: pick('united-states') },
        { label: groupLabels.international, places: pick('international') },
      ],
    },
  ]
    .map((entry) => ({ ...entry, sections: entry.sections.filter((section) => section.places.length > 0) }))
    .filter((entry) => entry.sections.length > 0)
}
