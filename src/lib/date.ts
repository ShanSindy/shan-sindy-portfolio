/**
 * Calendar dates from GitHub are plain YYYY-MM-DD strings in UTC. These read
 * one as midnight UTC on that date, whatever the visitor's time zone.
 */

/** Milliseconds since the epoch at midnight UTC on `iso` (YYYY-MM-DD). */
export function isoDayToTime(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number)
  return Date.UTC(y, m - 1, d)
}

/** A Date at midnight UTC on `iso` (YYYY-MM-DD). */
export function isoDayToDate(iso: string): Date {
  return new Date(isoDayToTime(iso))
}
