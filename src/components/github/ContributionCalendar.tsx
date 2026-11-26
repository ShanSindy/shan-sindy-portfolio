import { useId, useLayoutEffect, useMemo, useRef } from 'react'
import type { ContributionData, ContributionDay, ContributionLevel } from '../../lib/github'

/* Geometry in SVG units. The SVG scales to its container. */
const CELL = 10
const GAP = 3
const STEP = CELL + GAP
const LEFT = 30 // room for weekday labels
const TOP = 18 // room for month labels

/** Opacity of the accent colour for each GitHub contribution level. */
const LEVEL_OPACITY: Record<ContributionLevel, number> = { 0: 0, 1: 0.3, 2: 0.52, 3: 0.76, 4: 1 }

const parseDate = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d))
}
const monthShort = new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' })
const monthLong = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })
const dayLong = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
})

const plural = (n: number, word: string) => `${n.toLocaleString('en-US')} ${word}${n === 1 ? '' : 's'}`

function buildWeeks(days: ContributionDay[]) {
  // GitHub weeks start on Sunday; pad the first week so rows line up by weekday.
  const lead = parseDate(days[0].date).getUTCDay()
  const cells: (ContributionDay | null)[] = [...Array<null>(lead).fill(null), ...days]
  const weeks: (ContributionDay | null)[][] = []
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7))
  return weeks
}

function buildMonthLabels(weeks: (ContributionDay | null)[][]) {
  const labels: { x: number; text: string }[] = []
  let lastMonth = -1
  let lastWeek = -10
  weeks.forEach((week, w) => {
    const first = week.find((d): d is ContributionDay => d !== null)
    if (!first) return
    const date = parseDate(first.date)
    const month = date.getUTCMonth()
    // Label the first week of each month, if there is room for the text.
    if (month !== lastMonth && w - lastWeek >= 3) {
      labels.push({ x: LEFT + w * STEP, text: monthShort.format(date) })
      lastWeek = w
    }
    lastMonth = month
  })
  return labels
}

function buildMonthlyTotals(days: ContributionDay[]) {
  const totals = new Map<string, { label: string; count: number }>()
  for (const day of days) {
    const key = day.date.slice(0, 7)
    const entry = totals.get(key) ?? { label: monthLong.format(parseDate(day.date)), count: 0 }
    entry.count += day.count
    totals.set(key, entry)
  }
  return [...totals.values()]
}

interface ContributionCalendarProps {
  data: ContributionData
}

/**
 * Last-year contribution calendar drawn from real GitHub data.
 * Visual: a scalable SVG (hover a square for its date and count).
 * Assistive technology: a summary label plus a table of monthly totals.
 */
export function ContributionCalendar({ data }: ContributionCalendarProps) {
  const titleId = useId()
  const scrollRef = useRef<HTMLDivElement>(null)

  const weeks = useMemo(() => buildWeeks(data.days), [data.days])
  const monthLabels = useMemo(() => buildMonthLabels(weeks), [weeks])
  const monthlyTotals = useMemo(() => buildMonthlyTotals(data.days), [data.days])

  const width = LEFT + weeks.length * STEP - GAP
  const height = TOP + 7 * STEP - GAP
  const summary = `${plural(data.total, 'contribution')} in the last year`

  // On narrow screens the calendar scrolls sideways. It starts at the latest
  // week, and a refresh keeps it there only if the visitor hasn't scrolled
  // back through earlier weeks, so a refresh never undoes their scrolling.
  const pinnedToEnd = useRef(true)
  const onScroll = () => {
    const el = scrollRef.current
    if (el) pinnedToEnd.current = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2
  }
  useLayoutEffect(() => {
    const el = scrollRef.current
    if (el && pinnedToEnd.current) el.scrollLeft = el.scrollWidth
  }, [weeks])

  return (
    <div>
      <p id={titleId} className="font-display text-lg font-semibold text-ink">
        {summary}
      </p>

      <div
        ref={scrollRef}
        onScroll={onScroll}
        tabIndex={0}
        role="region"
        aria-label="Contribution calendar (scrolls sideways on small screens)"
        className="mt-4 overflow-x-auto pb-2"
      >
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-labelledby={titleId}
          className="block h-auto w-full min-w-[640px]"
        >
          {monthLabels.map((label) => (
            <text
              key={`${label.x}-${label.text}`}
              x={label.x}
              y={10}
              className="fill-muted font-mono"
              fontSize={9}
            >
              {label.text}
            </text>
          ))}
          {[
            ['Mon', 1],
            ['Wed', 3],
            ['Fri', 5],
          ].map(([text, row]) => (
            <text
              key={text}
              x={0}
              y={TOP + (row as number) * STEP + CELL - 1.5}
              className="fill-muted font-mono"
              fontSize={9}
            >
              {text}
            </text>
          ))}
          {weeks.map((week, w) =>
            week.map((day, d) =>
              day ? (
                <rect
                  key={day.date}
                  x={LEFT + w * STEP}
                  y={TOP + d * STEP}
                  width={CELL}
                  height={CELL}
                  rx={2}
                  className={day.level === 0 ? 'fill-sunken stroke-line' : 'fill-accent'}
                  fillOpacity={day.level === 0 ? 1 : LEVEL_OPACITY[day.level]}
                  strokeWidth={day.level === 0 ? 0.75 : 0}
                >
                  <title>
                    {`${day.count === 0 ? 'No' : day.count.toLocaleString('en-US')} contribution${day.count === 1 ? '' : 's'} on ${dayLong.format(parseDate(day.date))}`}
                  </title>
                </rect>
              ) : null,
            ),
          )}
        </svg>
      </div>

      {/* Legend */}
      <div className="mt-3 flex items-center justify-end gap-1.5 font-mono text-[11px] text-muted" aria-hidden="true">
        Less
        {([0, 1, 2, 3, 4] as const).map((level) => (
          <svg key={level} viewBox="0 0 10 10" className="size-2.5">
            <rect
              width={10}
              height={10}
              rx={2}
              className={level === 0 ? 'fill-sunken stroke-line' : 'fill-accent'}
              fillOpacity={level === 0 ? 1 : LEVEL_OPACITY[level]}
              strokeWidth={level === 0 ? 1 : 0}
            />
          </svg>
        ))}
        More
      </div>

      <table className="sr-only">
        <caption>Contributions per month, last year</caption>
        <thead>
          <tr>
            <th scope="col">Month</th>
            <th scope="col">Contributions</th>
          </tr>
        </thead>
        <tbody>
          {monthlyTotals.map((month) => (
            <tr key={month.label}>
              <th scope="row">{month.label}</th>
              <td>{month.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
