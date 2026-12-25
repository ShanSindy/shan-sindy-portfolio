import type { Page } from '@playwright/test'
import { expect, openHome, test } from './fixtures'

/**
 * The About link returns to the very top of the homepage: scroll position 0,
 * with the headshot and introduction in view. It must do so from the homepage
 * and from both case studies, on every click, from the mobile menu, with the
 * browser's history, and with or without reduced motion.
 */

const caseStudies = ['pharmacortex', 'music-city-jersey', 'medibridge', 'dataflowfoundry'].map((s) => `/projects/${s}/`)

const desktopAbout = (page: Page) =>
  page.getByRole('banner').getByRole('navigation', { name: 'Primary', exact: true }).getByRole('link', { name: 'About' })
const mobileAbout = (page: Page) => page.getByRole('navigation', { name: 'Primary, mobile' }).getByRole('link', { name: 'About' })
const menuButton = (page: Page) => page.getByRole('button', { name: 'Menu' })

const scrollY = (page: Page) => page.evaluate(() => Math.round(window.scrollY))
const scrollTo = (page: Page, y: number) => page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y)

/** Waits for the page to rest at its very top with the introduction and headshot showing. */
async function expectAtTop(page: Page) {
  await expect.poll(() => scrollY(page)).toBe(0)
  await expect(page.getByRole('heading', { level: 1, name: 'Shan Sindy' })).toBeInViewport()
  await expect(page.getByRole('img', { name: /Illustrated portrait of Shan Sindy/ })).toBeInViewport()
}

test.describe('with reduced motion', () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
  })

  test('returns to the top of the homepage on every click, including repeated ones', async ({ page }) => {
    await openHome(page)
    await expect(desktopAbout(page)).toHaveAttribute('aria-current', 'location')

    // Already at the top: clicking again changes nothing.
    await desktopAbout(page).click()
    await expectAtTop(page)

    for (const target of ['#skills', '#contact', '#experience']) {
      await page.getByRole('banner').getByRole('link', { name: target.slice(1), exact: false }).first().click()
      await expect.poll(() => scrollY(page)).toBeGreaterThan(300)
      await desktopAbout(page).click()
      await expectAtTop(page)
      await expect(desktopAbout(page)).toHaveAttribute('aria-current', 'location')
    }

    // Scrolled by hand to a spot, then the same link again.
    await scrollTo(page, 1500)
    await desktopAbout(page).click()
    await expectAtTop(page)
  })

  for (const path of caseStudies) {
    test(`goes to the top of the homepage from ${path}, repeatedly`, async ({ page }) => {
      await openHome(page, path)
      for (let visit = 0; visit < 2; visit++) {
        await scrollTo(page, 600)
        await desktopAbout(page).click()
        await expect(page).toHaveURL(/\/#top$/)
        await expectAtTop(page)
        await desktopAbout(page).click() // again, now on the homepage
        await expectAtTop(page)
        await page.goBack() // the browser's own history returns to the case study
        await expect(page).toHaveURL(new RegExp(`${path}$`))
        await page.goForward()
        await expectAtTop(page)
        await page.goto(path)
        await expect(page.getByRole('banner')).toBeVisible()
      }
    })
  }

  test('works from the mobile menu on the homepage and a case study', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await openHome(page)
    await scrollTo(page, 2000)
    await menuButton(page).click()
    await mobileAbout(page).click()
    await expect(page.getByRole('navigation', { name: 'Primary, mobile' })).toBeHidden()
    await expect(menuButton(page)).toHaveAttribute('aria-expanded', 'false')
    await expectAtTop(page)

    await page.goto(caseStudies[1])
    await scrollTo(page, 800)
    await menuButton(page).click()
    await mobileAbout(page).click()
    await expect(page).toHaveURL(/\/#top$/)
    await expectAtTop(page)
  })

  test('adds history entries that go back to where the visitor was', async ({ page }) => {
    await openHome(page)
    await page.getByRole('banner').getByRole('link', { name: 'Skills' }).click()
    await expect(page).toHaveURL(/#skills$/)
    await expect.poll(() => scrollY(page)).toBeGreaterThan(300)
    const atSkills = await scrollY(page)

    await desktopAbout(page).click()
    await expect(page).toHaveURL(/#top$/)
    await expectAtTop(page)

    await page.goBack()
    await expect(page).toHaveURL(/#skills$/)
    await expect.poll(async () => Math.abs((await scrollY(page)) - atSkills)).toBeLessThan(4)

    await page.goForward()
    await expectAtTop(page)
  })
})

test.describe('with smooth scrolling', () => {
  test('still arrives at the very top from far down the page', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await openHome(page)
    await scrollTo(page, 3000)
    await desktopAbout(page).click()
    await expectAtTop(page)
  })
})
