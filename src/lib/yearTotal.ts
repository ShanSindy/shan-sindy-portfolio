import type { ContributionDay } from './github'

export interface YearTotal {
  /** Calendar year, in UTC (GitHub's contribution calendar uses UTC dates). */
  year: number
  /** Sum of daily contributions from January 1 through today (UTC). */
  total: number
  /** First and last dates counted (YYYY-MM-DD). */
  from: string
  to: string
}

/**
 * Total contributions for the current calendar year, summed from the same
 * daily data as the calendar and streaks so every figure on the page comes
 * from one snapshot.
 *
 * GitHub's last-12-months window always includes January 1 of the current
 * year. If the data ever starts later than that, the total would be partial,
 * so this returns null instead of an undercount. It also returns null when the
 * data has no day from January 1 through today: a stale snapshot that ends
 * last year (for example, early in January) says nothing about this year, so
 * it is unavailable rather than a total of 0. Days present but all zero still
 * give a genuine 0.
 */
export function computeYearTotal(days: ContributionDay[], now: number = Date.now()): YearTotal | null {
  const today = new Date(now).toISOString().slice(0, 10)
  const year = Number(today.slice(0, 4))
  const from = `${year}-01-01`

  const dates = days.map((day) => day.date).sort()
  if (dates.length === 0 || dates[0] > from) return null

  const seen = new Set<string>()
  let total = 0
  for (const day of days) {
    if (day.date < from || day.date > today || seen.has(day.date)) continue
    seen.add(day.date)
    total += day.count
  }
  if (seen.size === 0) return null
  return { year, total, from, to: today }
}
