import type { Locator, Page } from '@playwright/test'
import { github } from '../src/data/github'
import { contributionDays, contributionsBody, eventsBody, expect, FIXED_NOW, openHome, test } from './fixtures'

/**
 * Data correctness in the browser: a refresh that changes the calendar's
 * columns keeps the dates a visitor has scrolled back to in view.
 */

test.describe('contribution calendar refresh on a narrow screen', () => {
  test.use({ fakeTimers: true, viewport: { width: 390, height: 844 } })

  const checkMs = github.freshnessCheckSeconds * 1000
  const calendar = (page: Page) => page.getByRole('region', { name: /Contribution calendar/ })
  const lastDayTitle = (page: Page) => calendar(page).locator('rect > title').last()
  const cell = (page: Page, date: RegExp) => calendar(page).locator('rect').filter({ has: page.locator('title', { hasText: date }) })

  /** The cell's left edge relative to the calendar's visible area, in pixels. */
  const offsetInView = (target: Locator) =>
    target.evaluate((rect) => {
      const region = rect.closest('[role="region"]')!
      return rect.getBoundingClientRect().left - region.getBoundingClientRect().left
    })

  /** Scrolls the calendar by `dx` pixels and resolves once the scroll event has been handled. */
  const scrollCalendarBy = (page: Page, dx: number) =>
    calendar(page).evaluate(
      (el, delta) =>
        new Promise<void>((resolve) => {
          el.addEventListener('scroll', () => resolve(), { once: true })
          el.scrollLeft += delta
        }),
      dx,
    )

  test('keeps the same dates in view when a refresh drops the oldest week', async ({ page, githubMock }) => {
    // The first snapshot ends on Friday, November 20, 2026 and starts on a
    // Saturday, so its first column holds one day. The refresh ends a day
    // later and starts on a Sunday: that column is gone and the calendar has
    // one week fewer, so every column moves and the SVG rescales.
    const nextDay = contributionsBody(contributionDays(new Date('2026-11-21T00:00:00Z')))
    githubMock.respond('contributions', { body: contributionsBody() }, { body: nextDay })
    // GitHub reports new activity after the page loads, which triggers the reload.
    githubMock.respond('events', { body: [] }, { body: eventsBody(new Date(FIXED_NOW.getTime() + 30_000)) })

    await page.emulateMedia({ reducedMotion: 'reduce' })
    await openHome(page)
    await page.locator('#github').scrollIntoViewIfNeeded()
    await expect(calendar(page)).toBeVisible()
    await expect(lastDayTitle(page)).toHaveText(/Friday, November 20, 2026/)
    const columnsBefore = await calendar(page).locator('svg').evaluate((svg) => svg.getAttribute('viewBox'))

    // Scroll back so June 14, 2026 sits near the left of the view.
    const june = cell(page, /Sunday, June 14, 2026/)
    await expect(june).toHaveCount(1)
    await scrollCalendarBy(page, (await offsetInView(june)) - 60)
    const before = await offsetInView(june)
    expect(before).toBeGreaterThan(40)
    expect(before).toBeLessThan(80)
    await expect(june).toBeInViewport()

    await page.clock.fastForward(checkMs + 1000)
    await expect.poll(() => githubMock.requests('contributions')).toBe(2)
    await expect(lastDayTitle(page)).toHaveText(/Saturday, November 21, 2026/)
    // The refresh did change the columns.
    expect(await calendar(page).locator('svg').evaluate((svg) => svg.getAttribute('viewBox'))).not.toBe(
      columnsBefore,
    )

    // The same date stays in the same place. The week at the left edge is kept
    // exactly; cells further right drift slightly because the SVG rescales
    // (about 1.3 px here), so allow a quarter of a column. Without keeping the
    // position by date, this cell moves about 4.7 px (the dropped column, partly
    // offset by the rescale) and the left edge moves a whole column.
    await expect(june).toBeInViewport()
    const column = await june.evaluate((rect) => rect.getBoundingClientRect().width * (13 / 10))
    expect(Math.abs((await offsetInView(june)) - before)).toBeLessThan(column / 4)
    const state = await calendar(page).evaluate((el) => el.scrollLeft + el.clientWidth >= el.scrollWidth - 2)
    expect(state, 'still scrolled back, not pinned to the latest week').toBe(false)
  })
})

test.describe('contribution freshness', () => {
  test.use({ fakeTimers: true })

  test('reloads past the provider cache only after GitHub reports new activity, then stops', async ({ page, githubMock }) => {
    githubMock.respond('events', { body: [] }, { body: eventsBody(new Date(FIXED_NOW.getTime() + 20_000)) })
    await openHome(page)
    await page.locator('#github').scrollIntoViewIfNeeded()
    await expect.poll(() => githubMock.requests('contributions')).toBe(1)

    // No new activity yet: a later check changes nothing.
    await page.clock.fastForward(61_000)
    await expect.poll(() => githubMock.requests('events')).toBe(2)
    await expect.poll(() => githubMock.requests('contributions')).toBe(2)

    // That reload counts as fresh, so the same activity does not trigger another.
    githubMock.respond('events', { body: eventsBody(new Date(FIXED_NOW.getTime() + 20_000)) })
    await page.clock.fastForward(61_000)
    await expect.poll(() => githubMock.requests('events')).toBe(3)
    await page.clock.fastForward(1000)
    expect(githubMock.requests('contributions')).toBe(2)
  })
})
