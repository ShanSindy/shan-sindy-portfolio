import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { day, run } from '../../test/fixtures'
import { ContributionCalendar } from './ContributionCalendar'

/**
 * Rendering and accessible output only. Scrolling and responsive layout need a
 * real browser (jsdom has no layout), so they are left to browser tests.
 */
// Synthetic data: late January to early February 2026, starting on a Thursday.
const days = [
  ...run('2026-01-29', [0, 1, 2]), // Jan 29–31
  day('2026-02-01', 1234),
  ...run('2026-02-02', [0, 3]), // Feb 2–3
]

describe('ContributionCalendar', () => {
  it('labels the calendar with the yearly total and describes each day', () => {
    render(<ContributionCalendar data={{ total: 1240, days }} />)

    const calendar = screen.getByRole('img', { name: '1,240 contributions in the last year' })
    expect(screen.getByRole('region', { name: /contribution calendar/i })).toContainElement(calendar)

    const titles = [...calendar.querySelectorAll('rect > title')].map((title) => title.textContent)
    expect(titles).toEqual([
      'No contributions on Thursday, January 29, 2026',
      '1 contribution on Friday, January 30, 2026',
      '2 contributions on Saturday, January 31, 2026',
      '1,234 contributions on Sunday, February 1, 2026',
      'No contributions on Monday, February 2, 2026',
      '3 contributions on Tuesday, February 3, 2026',
    ])
  })

  it('right-aligns a month label that would run past the last week', () => {
    // November 1 to December 6, 2026: December starts in the final column.
    const recent = run('2026-11-01', Array<number>(36).fill(0))
    render(<ContributionCalendar data={{ total: 0, days: recent }} />)
    const calendar = screen.getByRole('img')
    const width = calendar.getAttribute('viewBox')!.split(' ')[2]

    expect(within(calendar).getByText('Dec')).toHaveAttribute('text-anchor', 'end')
    expect(within(calendar).getByText('Dec')).toHaveAttribute('x', width)
    expect(within(calendar).getByText('Nov')).toHaveAttribute('text-anchor', 'start')
  })

  it('offers screen readers a table of monthly totals', () => {
    render(<ContributionCalendar data={{ total: 1, days: [day('2026-03-10', 1)] }} />)
    expect(screen.getByRole('img', { name: '1 contribution in the last year' })).toBeInTheDocument()

    render(<ContributionCalendar data={{ total: 1240, days }} />)
    const table = screen.getAllByRole('table', { name: 'Contributions per month, last year' })[1]
    const rows = within(table)
      .getAllByRole('row')
      .slice(1)
      .map((row) => [...row.children].map((cell) => cell.textContent))
    expect(rows).toEqual([
      ['January 2026', '3'],
      ['February 2026', '1237'],
    ])
  })
})
