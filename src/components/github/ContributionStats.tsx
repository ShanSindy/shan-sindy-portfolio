import { CalendarDays, Flame, Trophy } from 'lucide-react'
import { isoDayToDate } from '../../lib/date'
import type { ComponentType } from 'react'
import type { StreakSummary } from '../../lib/streaks'
import type { YearTotal } from '../../lib/yearTotal'

const dateFormat = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
})
const shortDateFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
const formatDate = (iso: string) => dateFormat.format(isoDayToDate(iso))
const formatRange = (start: string, end: string) =>
  start === end ? formatDate(start) : dateFormat.formatRange(isoDayToDate(start), isoDayToDate(end))

interface TileProps {
  icon: ComponentType<{ className?: string }>
  label: string
  /** Extra context for screen readers only, appended to the label. */
  srLabel?: string
  /** Number to show, or null when unavailable. */
  value: number | null
  unit: [singular: string, plural: string]
  /** Prefix the value with "at least". */
  atLeast?: boolean
  /** Dates and context, read by screen readers but not shown. */
  srDetail: string
}

function StatTile({ icon: Icon, label, srLabel, value, unit, atLeast = false, srDetail }: TileProps) {
  return (
    <div className="flex min-h-[7.75rem] flex-col justify-between gap-4 rounded-xl border border-accent/20 bg-gradient-to-br from-accent/[0.09] to-accent/[0.02] p-4 shadow-[inset_0_1px_0_0_rgb(255_255_255/0.05)]">
      <dt className="flex items-start gap-2.5 font-mono text-[11px] leading-4 tracking-[0.1em] text-muted uppercase">
        <span
          aria-hidden="true"
          className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg border border-accent/30 bg-accent/10 text-accent"
        >
          <Icon className="size-3.5" />
        </span>
        <span className="pt-1.5">
          {label}
          {srLabel && <span className="sr-only"> {srLabel}</span>}
        </span>
      </dt>
      <dd className="font-display text-3xl leading-none font-semibold tracking-tight text-ink sm:text-[2rem]">
        {value === null ? (
          <span className="text-xl text-muted">Unavailable</span>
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
            <span className="ml-0.5 font-sans text-base font-normal text-muted">
              {value === 1 ? unit[0] : unit[1]}
            </span>
          </>
        )}
      </dd>
      <dd className="sr-only">{srDetail}</dd>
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
  if (streaks) {
    const { current, longest, lastActive, periodStart, periodEnd } = streaks
    currentDetail =
      current.length > 0 && current.start && current.end
        ? `${formatRange(current.start, current.end)}.`
        : lastActive
          ? `No active streak. Last contribution ${formatDate(lastActive)}.`
          : 'No contributions in this period.'
    const period = `Calculated from ${formatRange(periodStart, periodEnd)}.`
    longestDetail =
      longest.length > 0 && longest.start && longest.end
        ? `${formatRange(longest.start, longest.end)}. ${period}`
        : `No contributions in this period. ${period}`
  }

  return (
    <dl className="grid gap-3 sm:gap-4 md:grid-cols-3">
      <StatTile
        icon={CalendarDays}
        label={yearLabel}
        value={yearTotal?.total ?? null}
        unit={['contribution', 'contributions']}
        srDetail={yearDetail}
      />
      <StatTile
        icon={Flame}
        label="Current streak"
        value={streaks?.current.length ?? null}
        unit={days}
        atLeast={streaks?.current.reachesWindowStart}
        srDetail={currentDetail}
      />
      <StatTile
        icon={Trophy}
        label="Longest streak"
        srLabel="in the last 12 months"
        value={streaks?.longest.length ?? null}
        unit={days}
        atLeast={streaks?.longest.reachesWindowStart}
        srDetail={longestDetail}
      />
    </dl>
  )
}
