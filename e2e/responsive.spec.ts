import { expect, test } from './fixtures'

/**
 * Every page at phone, tablet and laptop widths: no sideways scrolling, one
 * h1, and no failed requests. Browser emulation, not real devices.
 */

const pages = [
  '/',
  ...['pharmacortex', 'music-city-jersey', 'medibridge', 'dataflowfoundry'].map((s) => `/projects/${s}/`),
]
const widths = [
  { width: 360, height: 740 },
  { width: 768, height: 1024 },
  { width: 1280, height: 800 },
]

for (const path of pages) {
  for (const viewport of widths) {
    test(`${path} fits a ${viewport.width}px wide screen`, async ({ page }) => {
      const errors: string[] = []
      page.on('pageerror', (error) => errors.push(error.message))
      await page.setViewportSize(viewport)
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto(path)
      await expect(page.locator('h1')).toHaveCount(1)
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth))
        .toBeLessThanOrEqual(0)
      expect(errors).toEqual([])
    })
  }
}
