import { isoDayToDate } from '../../lib/date'
import type { StreakSummary } from '../../lib/streaks'
import type { YearTotal } from '../../lib/yearTotal'

const dateFormat = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
})
const shortDateFormat = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
})
const formatDate = (iso: string) => dateFormat.format(isoDayToDate(iso))
const formatRange = (start: string, end: string) =>
  start === end ? formatDate(start) : dateFormat.formatRange(isoDayToDate(start), isoDayToDate(end))

interface TileProps {
  label: string
  /** Shorter label for narrow screens, where the full one would not fit a third of the row. */
  shortLabel?: string
  /** Show the unit only from the sm breakpoint up; screen readers always get it. */
  compactUnit?: boolean
  /** Extra context for screen readers only, appended to the label. */
  srLabel?: string
  /** Number to show, or null when unavailable. */
  value: number | null
  unit: [singular: string, plural: string]
  /** Prefix the value with "at least". */
  atLeast?: boolean
  /** Dates and context, read by screen readers but not shown. */
  srDetail: string
  /** The dates the figure covers, shown under the value. Screen readers get srDetail instead. */
  caption: string
}

function StatTile({
  label,
  shortLabel,
  compactUnit = false,
  srLabel,
  value,
  unit,
  atLeast = false,
  srDetail,
  caption,
}: TileProps) {
  return (
    <div className="min-w-0 p-2.5 min-[380px]:p-3 sm:p-4">
      <dt className="font-mono text-[11px] leading-4 tracking-[0.08em] text-muted uppercase">
        {shortLabel ? (
          <>
            <span aria-hidden="true" className="sm:hidden">
              {shortLabel}
            </span>
            <span className="sr-only sm:not-sr-only">{label}</span>
          </>
        ) : (
          label
        )}
        {srLabel && <span className="sr-only"> {srLabel}</span>}
      </dt>
      <dd className="mt-2 font-display text-xl leading-none min-[380px]:text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
        {value === null ? (
          <span className="text-sm font-normal text-muted sm:text-base">Unavailable</span>
        ) : (
          <>
            {atLeast && (
              <>
                <span aria-hidden="true" className="text-accent">
                  ≥{' '}
                </span>
                <span className="sr-only">at least </span>
              </>
            )}
            {value.toLocaleString('en-US')}{' '}
            <span
              className={`font-sans text-sm font-normal text-muted ${
                compactUnit ? 'sr-only sm:not-sr-only sm:pl-0.5' : 'block pt-1 sm:inline sm:pt-0 sm:pl-0.5'
              }`}
            >
              {value === 1 ? unit[0] : unit[1]}
            </span>
          </>
        )}
      </dd>
      <dd className="sr-only">{srDetail}</dd>
      <dd aria-hidden="true" className="mt-2 text-xs leading-4 text-balance text-muted">
        {caption}
      </dd>
    </div>
  )
}

interface ContributionStatsProps {
  streaks: StreakSummary | null
  yearTotal: YearTotal | null
  /** Current UTC year, used to label the year tile even when unavailable. */
  year: number
}

/**
 * Current-year total plus current and longest streaks, all calculated from
 * the same contribution snapshot as the calendar below it. Dates and the
 * period each figure covers are kept for screen readers.
 */
export function ContributionStats({ streaks, yearTotal, year }: ContributionStatsProps) {
  const days: [string, string] = ['day', 'days']

  // Data that ends before today is labelled "through" its last date, so the
  // total never reads as complete up to today.
  const yearDetail = !yearTotal
    ? 'Not available for this data.'
    : yearTotal.throughToday
      ? `${formatRange(yearTotal.from, yearTotal.to)} so far.`
      : `${formatRange(yearTotal.from, yearTotal.to)}. Later days are not available yet.`
  const yearLabel =
    yearTotal && !yearTotal.throughToday
      ? `Contributions in ${year} through ${shortDateFormat.format(isoDayToDate(yearTotal.to))}`
      : `Contributions in ${year}`

  let currentDetail = 'Streak data is unavailable.'
  let longestDetail = 'Streak data is unavailable.'
  let currentCaption = 'Not available'
  let longestCaption = 'Not available'
  if (streaks) {
    const { current, longest, lastActive, periodStart, periodEnd } = streaks
    currentDetail =
      current.length > 0 && current.start && current.end
        ? `${formatRange(current.start, current.end)}.`
        : lastActive
          ? `No active streak. Last contribution ${formatDate(lastActive)}.`
          : 'No contributions in this period.'
    currentCaption =
      current.length > 0 && current.start && current.end
        ? formatRange(current.start, current.end)
        : lastActive
          ? `Last active ${formatDate(lastActive)}`
          : 'No contributions in this period'
    longestCaption =
      longest.length > 0 && longest.start && longest.end
        ? formatRange(longest.start, longest.end)
        : 'No contributions in this period'
    const period = `Calculated from ${formatRange(periodStart, periodEnd)}.`
    longestDetail =
      longest.length > 0 && longest.start && longest.end
        ? `${formatRange(longest.start, longest.end)}. ${period}`
        : `No contributions in this period. ${period}`
  }

  return (
    <div role="group" aria-label="GitHub contribution statistics">
      <dl className="grid grid-cols-3 divide-x divide-line overflow-hidden rounded-xl border border-line">
        <StatTile
          label={yearLabel}
          shortLabel={`${year} total`}
          compactUnit
          value={yearTotal?.total ?? null}
          unit={['contribution', 'contributions']}
          srDetail={yearDetail}
          caption={yearTotal ? formatRange(yearTotal.from, yearTotal.to) : 'Not available'}
        />
        <StatTile
          label="Current streak"
          value={streaks?.current.length ?? null}
          unit={days}
          atLeast={streaks?.current.reachesWindowStart}
          srDetail={currentDetail}
          caption={currentCaption}
        />
        <StatTile
          label="Longest streak"
          srLabel="in the last 12 months"
          value={streaks?.longest.length ?? null}
          unit={days}
          atLeast={streaks?.longest.reachesWindowStart}
          srDetail={longestDetail}
          caption={longestCaption}
        />
      </dl>
      {streaks && (
        <p className="mt-2 text-xs text-muted">
          Streaks are counted from GitHub’s calendar for {formatDate(streaks.periodStart)} –{' '}
          {formatDate(streaks.periodEnd)} (UTC dates), not all time. An empty today does not end the current streak.
        </p>
      )}
    </div>
  )
}
