import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { expect, openHome, test } from './fixtures'

/**
 * The case study pages: reachable from the homepage, accessible in both
 * themes, no sideways overflow on narrow screens, and every screenshot loads.
 */

const slugs = ['medibridge', 'dataflowfoundry'] as const
const names = { medibridge: 'MediBridge', dataflowfoundry: 'DataFlowFoundry' }

const axe = async (page: Page, label: string) => {
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
  expect(
    violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`),
    `axe violations (${label})`,
  ).toEqual([])
}

/** Scrolls each lazy image into view and waits until it has decoded. */
async function expectImagesLoad(page: Page) {
  const images = page.locator('main img')
  const count = await images.count()
  expect(count).toBeGreaterThan(0)
  for (let i = 0; i < count; i++) {
    await images.nth(i).scrollIntoViewIfNeeded()
    await expect.poll(() => images.nth(i).evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
  }
}

test('homepage project links open the case studies, which link back @smoke', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openHome(page)
  await expectImagesLoad(page)
  await page.getByRole('link', { name: /^Case study ?: MediBridge$/ }).click()
  await expect(page).toHaveURL(/\/projects\/medibridge\/$/)
  await expect(page.getByRole('heading', { level: 1, name: 'MediBridge' })).toBeVisible()
  await page.getByRole('link', { name: 'Next: DataFlowFoundry' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'DataFlowFoundry' })).toBeVisible()
  await page.getByRole('link', { name: 'All projects' }).click()
  await expect(page).toHaveURL(/\/#projects$/)
  await expect(page.locator('#projects-heading')).toBeInViewport()
})

for (const slug of slugs) {
  test(`${names[slug]} case study: screenshots load, no overflow, axe passes in both themes`, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(`/projects/${slug}/`)
    await expect(page.getByRole('heading', { level: 1, name: names[slug] })).toBeVisible()
    await expect(page).toHaveTitle(new RegExp(`${names[slug]} case study`))
    await expectImagesLoad(page)
    // The declared size reserves each image's space, so it must match the file's shape.
    const distorted = await page.locator('main img').evaluateAll((images: HTMLImageElement[]) =>
      images
        .filter((img) => Math.abs(img.naturalWidth / img.naturalHeight - img.width / img.height) > 0.01 ||
          Math.abs(img.naturalWidth / img.naturalHeight - Number(img.getAttribute('width')) / Number(img.getAttribute('height'))) > 0.01)
        .map((img) => img.src),
    )
    expect(distorted).toEqual([])
    await axe(page, `${slug} dark`)

    await page.getByRole('button', { name: 'Light theme' }).click()
    await expect(page.locator('html')).not.toHaveClass(/\bdark\b/)
    await axe(page, `${slug} light`)

    await page.setViewportSize({ width: 320, height: 640 })
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth))
      .toBeLessThanOrEqual(0)
    expect(errors).toEqual([])
  })
}
