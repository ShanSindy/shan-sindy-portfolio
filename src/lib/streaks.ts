import type { ContributionDay } from './github'

/**
 * Contribution streaks, calculated from GitHub's contribution calendar.
 *
 * Rules
 * - GitHub timestamps contributions in UTC, so calendar dates are UTC dates
 *   and "today" is the current UTC date.
 * - A streak is a run of consecutive dates with at least one contribution.
 *   A date missing from the data counts as a day without contributions.
 * - If today has no contributions yet, the current streak is still alive when
 *   yesterday had some: the day is not over, and new activity can take a
 *   little while to appear on GitHub.
 * - Dates after today (UTC) are ignored, in case the data is padded.
 * - The data only covers GitHub's last-year window, so a streak that reaches
 *   the first day of the window is flagged as possibly longer.
 */

export interface Streak {
  /** Number of consecutive days with contributions. */
  length: number
  /** First and last dates of the streak (YYYY-MM-DD), or null if length is 0. */
  start: string | null
  end: string | null
  /** The streak reaches the start of the data window, so it may be longer. */
  reachesWindowStart: boolean
}

export interface StreakSummary {
  current: Streak
  longest: Streak
  /** First and last dates covered by the data (UTC). */
  periodStart: string
  periodEnd: string
  /** The current date in UTC, which is "today" on GitHub's calendar. */
  today: string
  /** Latest date with at least one contribution, if any. */
  lastActive: string | null
  /** True when today (UTC) already has contributions. */
  todayHasContributions: boolean
}

const DAY_MS = 86_400_000

const toTime = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number)
  return Date.UTC(y, m - 1, d)
}
const toIso = (time: number) => new Date(time).toISOString().slice(0, 10)
const isNextDay = (previous: string, next: string) => toTime(next) - toTime(previous) === DAY_MS

const emptyStreak = (): Streak => ({ length: 0, start: null, end: null, reachesWindowStart: false })

export function computeStreaks(input: ContributionDay[], now: number = Date.now()): StreakSummary {
  const today = toIso(now)

  // Sort, drop duplicate and future dates.
  const seen = new Set<string>()
  const days = [...input]
    .sort((a, b) => a.date.localeCompare(b.date))
    .filter((day) => {
      if (day.date > today || seen.has(day.date)) return false
      seen.add(day.date)
      return true
    })
  if (days.length === 0) throw new Error('No contribution days to calculate streaks from')

  const periodStart = days[0].date
  const periodEnd = days[days.length - 1].date

  // Longest streak (the most recent one wins a tie).
  let longest = emptyStreak()
  let run = emptyStreak()
  let lastActive: string | null = null
  for (let i = 0; i < days.length; i++) {
    const day = days[i]
    if (day.count <= 0) {
      run = emptyStreak()
      continue
    }
    lastActive = day.date
    const continues = run.length > 0 && run.end !== null && isNextDay(run.end, day.date)
    run = continues
      ? { ...run, length: run.length + 1, end: day.date }
      : { length: 1, start: day.date, end: day.date, reachesWindowStart: i === 0 }
    if (run.length >= longest.length) longest = run
  }

  // Current streak: ends today, or yesterday if today has nothing yet.
  const counts = new Map(days.map((day) => [day.date, day.count]))
  const countOn = (time: number) => counts.get(toIso(time)) ?? 0
  const todayHasContributions = countOn(toTime(today)) > 0
  let cursor = todayHasContributions ? toTime(today) : toTime(today) - DAY_MS
  let current = emptyStreak()
  if (countOn(cursor) > 0) {
    const end = toIso(cursor)
    let length = 0
    while (countOn(cursor) > 0) {
      length += 1
      cursor -= DAY_MS
    }
    const start = toIso(cursor + DAY_MS)
    current = { length, start, end, reachesWindowStart: start === periodStart }
  }

  return { current, longest, periodStart, periodEnd, today, lastActive, todayHasContributions }
}
