import type { Page } from '@playwright/test'
import { expect, openHome, test } from './fixtures'

/**
 * Printing (and saving as PDF) and the browser bar colour (theme-color).
 */

/** Content that motion fades in, as the reduced-motion and axe tests select it. */
const revealSelector = 'main [style*="opacity"]:not([aria-hidden="true"])'

const sectionIds = ['about', 'projects', 'github', 'skills', 'experience', 'education', 'contact']

/** The element's opacity multiplied through its ancestors: what is actually painted. */
const paintedOpacity = (page: Page, selector: string) =>
  page.locator(selector).evaluate((el) => {
    let opacity = 1
    for (let node: Element | null = el; node; node = node.parentElement) {
      opacity *= Number(getComputedStyle(node).opacity)
    }
    return opacity
  })

test.describe('print', () => {
  test('shows every faded-in element and section heading without scrolling @smoke', async ({ page }) => {
    // Normal motion, and no scrolling: most reveals below the hero never start.
    // The hero entrance plays on load; wait for it to finish first, because
    // WebKit lets a running animation override the print styles (a known
    // limitation for printing during the first moment after load).
    await openHome(page)
    await expect
      .poll(() =>
        page.evaluate(() =>
          Array.from(document.querySelectorAll('#top [style*="opacity"]:not([aria-hidden="true"])')).every(
            (el) => getComputedStyle(el).opacity === '1',
          ),
        ),
      )
      .toBe(true)
    await page.emulateMedia({ media: 'print' })

    const styles = await page.evaluate(
      (selector) =>
        Array.from(document.querySelectorAll(selector)).map((el) => {
          const style = getComputedStyle(el)
          return { opacity: style.opacity, transform: style.transform, element: el.outerHTML.slice(0, 100) }
        }),
      revealSelector,
    )
    expect(styles.length).toBeGreaterThan(40)
    // An identity matrix is the same as no transform.
    const identity = new Set(['none', 'matrix(1, 0, 0, 1, 0, 0)'])
    expect(styles.filter((s) => s.opacity !== '1' || !identity.has(s.transform))).toEqual([])

    for (const id of ['hero', ...sectionIds]) {
      const heading = `#${id}-heading`
      await expect(page.locator(heading)).toBeVisible()
      expect(await paintedOpacity(page, heading), `${heading} painted opacity`).toBe(1)
    }

    // On-screen controls and the fixed backdrop stay out of the printout.
    await expect(page.getByRole('button', { name: 'Menu' })).toBeHidden()
    await expect(page.getByRole('button', { name: 'Light theme' })).toBeHidden()
    const backdrop = await page.evaluate(() =>
      ['::before', '::after'].map((pseudo) => getComputedStyle(document.body, pseudo).display),
    )
    expect(backdrop).toEqual(['none', 'none'])
    await expect(page.getByRole('banner')).toHaveCSS('position', 'static')

    // Back on screen, the normal animated state returns.
    await page.emulateMedia({ media: 'screen' })
    await expect(page.getByRole('banner')).toHaveCSS('position', 'sticky')
  })
})

test.describe('theme-color', () => {
  const themeColor = (page: Page) => page.locator('meta[name="theme-color"]')
  /** The active theme's --canvas, the page background. */
  const canvas = (page: Page) =>
    page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--canvas').trim())

  test('matches the canvas of the saved theme on load and of every theme chosen @smoke', async ({ page }) => {
    // First visit: dark, the default.
    await openHome(page)
    await expect(page.locator('html')).toHaveClass(/\bdark\b/)
    await expect(themeColor(page)).toHaveAttribute('content', '#050b0d')
    expect(await canvas(page)).toBe('#050b0d')

    // A saved light theme is applied before the app loads.
    await page.evaluate(() => localStorage.setItem('theme', 'light'))
    await page.reload()
    await expect(page.getByRole('banner')).toBeVisible()
    await expect(page.locator('html')).not.toHaveClass(/\bdark\b/)
    await expect(themeColor(page)).toHaveAttribute('content', '#f1f7f7')
    expect(await canvas(page)).toBe('#f1f7f7')

    // Toggling updates it each time.
    const toggle = page.getByRole('button', { name: 'Light theme' })
    await expect(toggle).toHaveAttribute('aria-pressed', 'true')
    await toggle.click()
    await expect(toggle).toHaveAttribute('aria-pressed', 'false')
    await expect(themeColor(page)).toHaveAttribute('content', '#050b0d')
    expect(await canvas(page)).toBe('#050b0d')
    await toggle.click()
    await expect(themeColor(page)).toHaveAttribute('content', '#f1f7f7')
    expect(await canvas(page)).toBe('#f1f7f7')
    await expect(page.locator('meta[name="theme-color"]')).toHaveCount(1)
  })
})
