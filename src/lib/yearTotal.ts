import { isoDayToTime } from './date'
import type { ContributionDay } from './github'

const DAY_MS = 86_400_000

export interface YearTotal {
  /** Calendar year, in UTC (GitHub's contribution calendar uses UTC dates). */
  year: number
  /** Sum of daily contributions from January 1 through `to` (UTC). */
  total: number
  /** First and last dates counted (YYYY-MM-DD). `to` is never after today. */
  from: string
  to: string
  /** True when the data reaches today; false when it ends earlier (delayed). */
  throughToday: boolean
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
 *
 * The total covers January 1 through the last day in the data (never after
 * today). If the data ends before today, `throughToday` is false, so the
 * total can be shown as "through" that date rather than as complete. A missing
 * day inside that range is not assumed to be zero: the total is unavailable.
 */
export function computeYearTotal(days: ContributionDay[], now: number = Date.now()): YearTotal | null {
  const today = new Date(now).toISOString().slice(0, 10)
  const year = Number(today.slice(0, 4))
  const from = `${year}-01-01`

  const dates = days.map((day) => day.date).sort()
  if (dates.length === 0 || dates[0] > from) return null

  const seen = new Set<string>()
  let total = 0
  let to = ''
  for (const day of days) {
    if (day.date < from || day.date > today || seen.has(day.date)) continue
    seen.add(day.date)
    total += day.count
    if (day.date > to) to = day.date
  }
  if (seen.size === 0) return null
  // Every day from January 1 through `to` must be present.
  if (seen.size !== (isoDayToTime(to) - isoDayToTime(from)) / DAY_MS + 1) return null
  return { year, total, from, to, throughToday: to === today }
}
