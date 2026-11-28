import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { YearTotal } from '../../lib/yearTotal'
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
