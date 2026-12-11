import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { contributionDays, contributionsBody, expect, FIXED_NOW, openHome, test } from './fixtures'

/**
 * The statistics row above the contribution calendar, in a real browser with
 * the clock fixed at Friday, November 20, 2026, 15:00 UTC: figures worked out
 * from the same data as the calendar, the period they cover, today still in
 * progress, unavailable data, and the layout in both themes at phone, tablet
 * and desktop widths.
 */

type Day = ReturnType<typeof contributionDays>[number]

/** The default synthetic data with chosen dates set to a count (zero for an empty day). */
function days(overrides: Record<string, number>): Day[] {
  return contributionDays().map((day) => {
    const count = overrides[day.date] ?? day.count
    return { ...day, count, level: count === 0 ? 0 : 2 }
  })
}

/** Every date from `from` to `to`, inclusive, set to the same count. */
function between(from: string, to: string, count: number): Record<string, number> {
  const result: Record<string, number> = {}
  for (let t = Date.parse(from); t <= Date.parse(to); t += 86_400_000)
    result[new Date(t).toISOString().slice(0, 10)] = count
  return result
}

const stats = (page: Page) => page.getByRole('group', { name: 'GitHub contribution statistics' })
const tile = (page: Page, label: string) => stats(page).locator('dl > div').filter({ hasText: label })

async function openStats(page: Page, theme: 'dark' | 'light' = 'dark') {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript((value) => localStorage.setItem('theme', value), theme)
  await openHome(page)
  await page.locator('#github').scrollIntoViewIfNeeded()
}

test.describe('figures', () => {
  test('are worked out from the calendar data and name the dates they cover', async ({ page, githubMock }) => {
    // Oct 1-10 and Nov 15-20 are active, with empty days around them.
    const data = days({
      ...between('2025-01-01', '2026-09-30', 0),
      ...between('2026-10-01', '2026-10-10', 2),
      ...between('2026-10-11', '2026-11-14', 0),
      ...between('2026-11-15', '2026-11-20', 2),
    })
    githubMock.respond('contributions', { body: contributionsBody(data) })
    await openStats(page)

    const total2026 = data.filter((d) => d.date >= '2026-01-01').reduce((sum, d) => sum + d.count, 0)
    await expect(tile(page, 'Contributions in 2026')).toContainText(
      `${total2026.toLocaleString('en-US')} contributions`,
    )
    await expect(tile(page, 'Contributions in 2026')).toContainText(/Jan 1\s*–\s*Nov 20, 2026/)
    await expect(tile(page, 'Current streak')).toContainText('6 days')
    await expect(tile(page, 'Current streak')).toContainText(/Nov 15\s*–\s*20, 2026/)
    await expect(tile(page, 'Longest streak')).toContainText('10 days')
    await expect(tile(page, 'Longest streak')).toContainText(/Oct 1\s*–\s*10, 2026/)
    await expect(page.getByText(/not all time/)).toContainText(/Nov 15, 2025\s*–\s*Nov 20, 2026/)
    // The same snapshot feeds the calendar below.
    await expect(page.getByRole('img', { name: /contributions in the last year/ })).toBeVisible()
  })

  test('keep the current streak going while today is still empty', async ({ page, githubMock }) => {
    githubMock.respond('contributions', {
      body: contributionsBody(
        days({
          ...between('2025-01-01', '2026-11-14', 0),
          ...between('2026-11-15', '2026-11-19', 2),
          '2026-11-20': 0,
        }),
      ),
    })
    await openStats(page)
    await expect(tile(page, 'Current streak')).toContainText('5 days')
    await expect(tile(page, 'Current streak')).toContainText(/Nov 15\s*–\s*19, 2026/)
  })

  test('show a genuine zero, with no invented dates, when there is no activity', async ({ page, githubMock }) => {
    githubMock.respond('contributions', {
      body: contributionsBody(days(between('2025-01-01', '2026-11-20', 0))),
    })
    await openStats(page)
    for (const label of ['Current streak', 'Longest streak']) {
      await expect(tile(page, label)).toContainText('0 days')
      await expect(tile(page, label)).toContainText('No contributions in this period')
    }
    await expect(tile(page, 'Contributions in 2026')).toContainText('0 contributions')
  })

  test('are absent, not zero, when the contribution data is unavailable', async ({ page, githubMock }) => {
    githubMock.respond('contributions', { status: 500 }, { status: 500 }, { status: 500 })
    await openStats(page)
    await expect(page.getByText('Contribution activity is unavailable right now.')).toBeVisible()
    await expect(stats(page)).toHaveCount(0)
    await expect(page.getByText(/\b0 days\b/)).toHaveCount(0)
  })
})

const viewports = [
  { name: 'small phone', width: 320, height: 640 },
  { name: 'phone', width: 390, height: 844 },
  { name: 'tablet', width: 820, height: 1180 },
  { name: 'desktop', width: 1440, height: 900 },
]

for (const theme of ['dark', 'light'] as const) {
  for (const viewport of viewports) {
    test(`layout: one compact row above the calendar, ${theme} theme, ${viewport.name} (${viewport.width}px)`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport)
      await openStats(page, theme)
      await expect(page.locator('html')).toHaveClass(theme === 'dark' ? /\bdark\b/ : /^(?!.*\bdark\b)/)
      await expect(stats(page)).toBeVisible()

      const layout = await stats(page).evaluate((group) => {
        const cells = [...group.querySelectorAll('dl > div')].map((el) => el.getBoundingClientRect())
        const clipped = [...group.querySelectorAll('dt, dd')]
          .filter((el) => !el.classList.contains('sr-only') && el.scrollWidth > el.clientWidth + 1)
          .map((el) => el.textContent)
        const calendar = document.querySelector('[role="region"][aria-label*="Contribution calendar"]')
        return {
          cells: cells.length,
          sameRow: new Set(cells.map((c) => Math.round(c.top))).size === 1,
          minWidth: Math.min(...cells.map((c) => c.width)),
          right: group.getBoundingClientRect().right,
          clipped,
          aboveCalendar: !!calendar && group.getBoundingClientRect().bottom <= calendar.getBoundingClientRect().top,
          pageOverflow: document.documentElement.scrollWidth - window.innerWidth,
        }
      })
      expect(layout.cells).toBe(3)
      expect(layout.sameRow, 'the three figures share one row').toBe(true)
      expect(layout.minWidth).toBeGreaterThan(70)
      expect(layout.right).toBeLessThanOrEqual(viewport.width)
      expect(layout.clipped, 'no clipped text').toEqual([])
      expect(layout.aboveCalendar).toBe(true)
      expect(layout.pageOverflow).toBeLessThanOrEqual(0)

      const { violations } = await new AxeBuilder({ page })
        .include('[aria-label="GitHub contribution statistics"]')
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze()
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([])
    })
  }
}

test('stats do not shift the layout when the data arrives', async ({ page, githubMock }) => {
  const gate = (await import('./fixtures')).hold()
  githubMock.respond('contributions', { gate: gate.gate })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openHome(page)
  const card = page.locator('#github h3', { hasText: 'Contributions' })
  await card.scrollIntoViewIfNeeded()
  await expect(page.locator('#github [aria-hidden="true"].animate-pulse')).toBeVisible()
  const before = await page.locator('#github').evaluate((el) => el.getBoundingClientRect().height)
  gate.release()
  await expect(stats(page)).toBeVisible()
  const after = await page.locator('#github').evaluate((el) => el.getBoundingClientRect().height)
  expect(Math.abs(after - before), 'section height changes by under 40px when data replaces the skeleton').toBeLessThan(
    40,
  )
  void FIXED_NOW
})
