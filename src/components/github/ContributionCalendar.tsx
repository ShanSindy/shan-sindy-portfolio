import { useId, useLayoutEffect, useMemo, useRef } from 'react'
import type { ContributionData, ContributionDay, ContributionLevel } from '../../lib/github'
import { isoDayToDate } from '../../lib/date'

/* Geometry in SVG units. The SVG scales to its container. */
const CELL = 10
const GAP = 3
const STEP = CELL + GAP
const LEFT = 30 // room for weekday labels
const TOP = 18 // room for month labels
const MONTH_LABEL = 18 // width of a three-letter month name

/** Opacity of the accent colour for each GitHub contribution level. */
const LEVEL_OPACITY: Record<ContributionLevel, number> = { 0: 0, 1: 0.3, 2: 0.52, 3: 0.76, 4: 1 }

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
  const lead = isoDayToDate(days[0].date).getUTCDay()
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
    const date = isoDayToDate(first.date)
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
    const entry = totals.get(key) ?? { label: monthLong.format(isoDayToDate(day.date)), count: 0 }
    entry.count += day.count
    totals.set(key, entry)
  }
  return [...totals.values()]
}

/** Rendered pixels per SVG unit of the calendar in `el`, or 0 before layout. */
function pixelsPerUnit(el: HTMLElement, width: number) {
  const rendered = el.querySelector('svg')?.getBoundingClientRect().width ?? 0
  return rendered / width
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
  //
  // A refresh can drop the oldest week (every column moves left by one) and
  // change the number of weeks (the SVG rescales to the same width). So for a
  // visitor who has scrolled back, the position is kept by date, not pixels:
  // the week at the left edge stays at the left edge.
  const pinnedToEnd = useRef(true)
  const anchor = useRef<{ date: string; offset: number } | null>(null)
  const onScroll = () => {
    const el = scrollRef.current
    if (!el) return
    pinnedToEnd.current = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2
    const scale = pixelsPerUnit(el, width)
    if (pinnedToEnd.current || scale <= 0) {
      anchor.current = null
      return
    }
    // The week at the left edge, and how far (in pixels) the view starts from it.
    const left = el.scrollLeft / scale
    const column = Math.min(weeks.length - 1, Math.max(0, Math.floor((left - LEFT) / STEP)))
    const date = weeks[column].findLast((d) => d !== null)?.date
    anchor.current = date ? { date, offset: el.scrollLeft - (LEFT + column * STEP) * scale } : null
  }
  useLayoutEffect(() => {
    const el = scrollRef.current
    if (!el) return
    if (pinnedToEnd.current) {
      el.scrollLeft = el.scrollWidth
      return
    }
    const kept = anchor.current
    const scale = pixelsPerUnit(el, width)
    if (!kept || scale <= 0) return
    const column = weeks.findIndex((week) => week.some((d) => d?.date === kept.date))
    // If that week has left the data, the view stays where it is.
    if (column >= 0) el.scrollLeft = Math.max(0, (LEFT + column * STEP) * scale + kept.offset)
  }, [weeks, width])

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
          {monthLabels.map((label) => {
            // A month that starts in the last columns would be cut off.
            const clipped = label.x + MONTH_LABEL > width
            return (
              <text
                key={`${label.x}-${label.text}`}
                x={clipped ? width : label.x}
                textAnchor={clipped ? 'end' : 'start'}
                y={10}
                className="fill-muted font-mono"
                fontSize={9}
              >
                {label.text}
              </text>
            )
          })}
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
                    {`${day.count === 0 ? 'No' : day.count.toLocaleString('en-US')} contribution${day.count === 1 ? '' : 's'} on ${dayLong.format(isoDayToDate(day.date))}`}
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
