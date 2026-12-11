import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { computeStreaks } from '../../lib/streaks'
import type { YearTotal } from '../../lib/yearTotal'
import { run } from '../../test/fixtures'
import { ContributionStats } from './ContributionStats'

/** The yearly tile: its visible label, value and screen-reader detail. */
function yearTile(label: string | RegExp) {
  const tile = screen.getByText(label).closest('div')!
  const [value, detail] = within(tile).getAllByRole('definition')
  return { value: value.textContent, detail: detail.textContent }
}

/** Intl puts thin spaces around the dash in a date range. */
const range = (text: string) => text.replace(' – ', ' – ')

const total = (overrides: Partial<YearTotal>): YearTotal => ({
  year: 2026,
  total: 42,
  from: '2026-01-01',
  to: '2026-03-14',
  throughToday: true,
  ...overrides,
})

describe('ContributionStats yearly total', () => {
  it('shows data that reaches today as the total so far', () => {
    render(<ContributionStats streaks={null} yearTotal={total({})} year={2026} />)
    expect(yearTile('Contributions in 2026')).toEqual({
      value: '42 contributions',
      detail: range('Jan 1 – Mar 14, 2026 so far.'),
    })
  })

  it('labels delayed data with the last day it covers', () => {
    render(<ContributionStats streaks={null} yearTotal={total({ to: '2026-03-10', throughToday: false })} year={2026} />)
    expect(yearTile('Contributions in 2026 through Mar 10')).toEqual({
      value: '42 contributions',
      detail: range('Jan 1 – Mar 10, 2026. Later days are not available yet.'),
    })
  })

  it('keeps a genuine 0 with the right qualifier', () => {
    const { unmount } = render(<ContributionStats streaks={null} yearTotal={total({ total: 0 })} year={2026} />)
    expect(yearTile('Contributions in 2026').value).toBe('0 contributions')
    unmount()

    render(
      <ContributionStats
        streaks={null}
        yearTotal={total({ total: 0, to: '2026-01-02', throughToday: false })}
        year={2026}
      />,
    )
    expect(yearTile('Contributions in 2026 through Jan 2')).toEqual({
      value: '0 contributions',
      detail: range('Jan 1 – 2, 2026. Later days are not available yet.'),
    })
  })

  it('shows Unavailable, with no number, when there is no total', () => {
    render(<ContributionStats streaks={null} yearTotal={null} year={2026} />)
    expect(yearTile('Contributions in 2026')).toEqual({
      value: 'Unavailable',
      detail: 'Not available for this data.',
    })
  })
})

/** Friday, November 20, 2026, 15:00 UTC: the day the figures below are worked out for. */
const NOW = Date.parse('2026-11-20T15:00:00Z')
const ones = (n: number) => Array<number>(n).fill(1)
const zeros = (n: number) => Array<number>(n).fill(0)

/** A stat's value, screen-reader detail and visible caption, found by its label. */
function stat(label: string) {
  const cell = screen.getByText(label).closest('div')!
  const [value, detail, caption] = within(cell).getAllByRole('definition', { hidden: true })
  return { value: value.textContent, detail: detail.textContent, caption: caption?.textContent }
}

function renderStats(counts: number[] | null, start = '2026-10-01') {
  const streaks = counts ? computeStreaks(run(start, counts), NOW) : null
  render(<ContributionStats streaks={streaks} yearTotal={total({ to: '2026-11-20' })} year={2026} />)
}

describe('ContributionStats streaks', () => {
  // Oct 1 empty, Oct 2-16 active, 30 empty days, then Nov 16-20 active (today).
  const interrupted = [0, ...ones(15), ...zeros(30), ...ones(5)]

  it('shows the current and longest streak with the dates each one covers', () => {
    renderStats(interrupted)
    expect(stat('Current streak')).toMatchObject({ value: '5 days', caption: expect.stringMatching(/^Nov 16\s*–\s*20, 2026$/) })
    expect(stat('Longest streak')).toMatchObject({ value: '15 days', caption: expect.stringMatching(/^Oct 2\s*–\s*16, 2026$/) })
  })

  it('keeps the current streak alive when today has no contributions yet', () => {
    // The same run, but today (Nov 20) is still empty: the streak ends yesterday.
    renderStats([0, ...ones(15), ...zeros(30), ...ones(4), 0])
    expect(stat('Current streak')).toMatchObject({ value: '4 days', caption: expect.stringMatching(/^Nov 16\s*–\s*19, 2026$/) })
  })

  it('shows a genuine 0 and the last active day when the streak has ended', () => {
    // Active Oct 2-16, nothing since: neither today nor yesterday has activity.
    renderStats([0, ...ones(15), ...zeros(35)])
    expect(stat('Current streak')).toMatchObject({ value: '0 days', caption: 'Last active Oct 16, 2026' })
    expect(stat('Longest streak').value).toBe('15 days')
  })

  it('shows 0 days, without made-up dates, when there are no contributions', () => {
    renderStats(zeros(51))
    expect(stat('Current streak')).toMatchObject({ value: '0 days', caption: 'No contributions in this period' })
    expect(stat('Longest streak')).toMatchObject({ value: '0 days', caption: 'No contributions in this period' })
  })

  it('says "at least" for a streak that runs to the start of the data', () => {
    // Active from the first day of the data, so it may have started earlier.
    renderStats([...ones(10), ...zeros(41)])
    expect(stat('Longest streak').value).toMatch(/^≥\s*at least 10 days$/)
    expect(stat('Longest streak').detail).toMatch(/Oct 1/)
    expect(screen.getAllByText('at least', { exact: false })).not.toHaveLength(0)
  })

  it('shows Unavailable, with no number and no period, when streaks cannot be calculated', () => {
    renderStats(null)
    for (const label of ['Current streak', 'Longest streak']) {
      expect(stat(label)).toEqual({ value: 'Unavailable', detail: 'Streak data is unavailable.', caption: 'Not available' })
    }
    expect(screen.queryByText(/not all time/i)).not.toBeInTheDocument()
  })

  it('names the reporting period and says streaks are not all-time records', () => {
    renderStats(interrupted)
    const note = screen.getByText(/not all time/i)
    expect(note).toHaveTextContent(/Oct 1, 2026\s*–\s*Nov 20, 2026/)
    expect(note).toHaveTextContent(/UTC/)
    expect(note).toHaveTextContent(/empty today does not end the current streak/i)
  })

  it('shows the period the total covers', () => {
    renderStats(interrupted)
    expect(stat('Contributions in 2026').caption).toMatch(/^Jan 1\s*–\s*Nov 20, 2026$/)
  })
})
