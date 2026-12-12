import type { Page } from '@playwright/test'
import { contributionDays, contributionsBody, eventsBody, expect, openHome, test } from './fixtures'
import { navItems } from '../src/data/navigation'

/**
 * Browser behaviour that depends on real layout: page overflow at common
 * viewports, scroll-driven navigation state, the mobile menu and the
 * sideways-scrolling contribution calendar.
 */

const loadedStatus = (page: Page) =>
  page.getByRole('status').filter({ hasText: 'GitHub contribution activity loaded.' })

/** Opens the page with reduced motion, so smooth scrolling and reveal motion never interfere. */
async function openStill(page: Page) {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openHome(page)
}

/** Scrolls the GitHub section near view and waits for its data, so the page height is final. */
async function settleGitHub(page: Page) {
  await page.locator('#github').scrollIntoViewIfNeeded()
  await expect(loadedStatus(page)).toBeAttached()
  await expect(page.getByRole('region', { name: /Contribution calendar/ })).toBeVisible()
}

const desktopNav = (page: Page) => page.getByRole('banner').getByRole('navigation', { name: 'Primary', exact: true })
const mobileNav = (page: Page) => page.getByRole('navigation', { name: 'Primary, mobile' })
const menuButton = (page: Page) => page.getByRole('button', { name: 'Menu' })

/** The labels of the links currently marked aria-current="location" in a nav. */
const currentLinks = (page: Page, nav = desktopNav(page)) =>
  nav.locator('a[aria-current="location"]').allTextContents()

const scrollWidthOverflow = (page: Page) =>
  page.evaluate(() => {
    const root = document.scrollingElement ?? document.documentElement
    return root.scrollWidth - window.innerWidth
  })

test.describe('layout', () => {
  test('has no horizontal page overflow at phone, landscape and desktop sizes @smoke', async ({ page }) => {
    const viewports = [
      { width: 320, height: 640 },
      { width: 390, height: 844 },
      { width: 844, height: 390 },
      { width: 1440, height: 900 },
      { width: 1920, height: 1080 },
    ]
    await page.setViewportSize(viewports[0])
    await openStill(page)
    await settleGitHub(page)
    // Visit the bottom too, so every lazily revealed block has rendered.
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))

    for (const viewport of viewports) {
      await page.setViewportSize(viewport)
      await expect
        .poll(() => scrollWidthOverflow(page), { message: `overflow at ${viewport.width}x${viewport.height}` })
        .toBeLessThanOrEqual(0)
    }
  })
})

test.describe('static sections', () => {
  test('render every static section with its heading and log no console errors @smoke', async ({ page }) => {
    const errors: string[] = []
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text())
    })
    page.on('pageerror', (error) => errors.push(error.message))

    await openStill(page)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()

    for (const id of ['projects', 'skills', 'experience', 'contact']) {
      const section = page.locator(`section#${id}`)
      await section.scrollIntoViewIfNeeded()
      const heading = section.locator(`h2#${id}-heading`)
      await expect(heading, `#${id} heading`).toBeVisible()
      await expect(heading).not.toBeEmpty()
      await expect(page.getByRole('region', { name: (await heading.textContent()) ?? '' })).toHaveAttribute('id', id)
    }
    await settleGitHub(page)
    expect(errors).toEqual([])
  })
})

test.describe('active navigation', () => {
  for (const viewport of [
    { width: 1920, height: 1080 },
    { width: 1440, height: 900 },
  ]) {
    test(`follows real scrolling at ${viewport.width}x${viewport.height}`, async ({ page }) => {
      await page.setViewportSize(viewport)
      await openStill(page)
      await settleGitHub(page)
      await page.evaluate(() => window.scrollTo(0, 0))

      // Scrolling down: put each section across the whole reading band
      // (25%-30% of the viewport height, top at 20%) unless the page cannot scroll that far.
      const reached: string[] = []
      for (const item of navItems.slice(0, -1)) {
        const target = await page.evaluate((id) => {
          const top = document.getElementById(id)!.getBoundingClientRect().top + window.scrollY
          const max = document.documentElement.scrollHeight - window.innerHeight
          const y = Math.round(top - window.innerHeight * 0.2)
          return y < max - 2 ? y : null
        }, item.id)
        if (target === null) continue
        await page.evaluate((y) => window.scrollTo(0, y), target)
        await expect.poll(() => currentLinks(page), { message: `scrolled to ${item.id}` }).toEqual([item.label])
        reached.push(item.id)
      }
      // Every section above the last is tall enough to reach the band.
      expect(reached).toEqual(['top', 'projects', 'skills', 'experience'])

      // At the bottom of the page the last section is current.
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
      await expect.poll(() => currentLinks(page)).toEqual(['Contact'])

      // Scrolling back up moves the marker back.
      for (const id of ['skills', 'projects']) {
        await page.evaluate((sectionId) => {
          const top = document.getElementById(sectionId)!.getBoundingClientRect().top + window.scrollY
          window.scrollTo(0, Math.round(top - window.innerHeight * 0.2))
        }, id)
        const label = navItems.find((item) => item.id === id)!.label
        await expect.poll(() => currentLinks(page), { message: `scrolled back to ${id}` }).toEqual([label])
      }

      // At the very top the introduction is in view, so About is current.
      await page.evaluate(() => window.scrollTo(0, 0))
      await expect.poll(() => currentLinks(page)).toEqual(['About'])

      // Clicking a link scrolls there and marks it.
      await desktopNav(page).getByRole('link', { name: 'Contact' }).click()
      await expect(page).toHaveURL(/#contact$/)
      await expect(desktopNav(page).getByRole('link', { name: 'Contact' })).toHaveAttribute('aria-current', 'location')
      await expect.poll(() => currentLinks(page)).toEqual(['Contact'])
    })
  }
})

test.describe('mobile menu', () => {
  test('opens, navigates and closes on a 390x844 phone, and closes at the desktop breakpoint', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await openStill(page)
    await expect(desktopNav(page)).toBeHidden()

    await menuButton(page).click()
    await expect(menuButton(page)).toHaveAttribute('aria-expanded', 'true')
    const menu = mobileNav(page)
    await expect(menu).toBeVisible()
    for (const item of navItems) await expect(menu.getByRole('link', { name: item.label, exact: true })).toBeVisible()

    await menu.getByRole('link', { name: 'Experience' }).click()
    await expect(menu).toBeHidden()
    await expect(menuButton(page)).toHaveAttribute('aria-expanded', 'false')
    await expect(page).toHaveURL(/#experience$/)
    // The section heading lands just below the sticky header.
    await expect
      .poll(() => page.locator('#experience').evaluate((el) => Math.round(el.getBoundingClientRect().top)))
      .toBeGreaterThanOrEqual(60)
    await expect
      .poll(() => page.locator('#experience').evaluate((el) => Math.round(el.getBoundingClientRect().top)))
      .toBeLessThanOrEqual(100)
    await expect(page.locator('#experience-heading')).toBeInViewport()

    // Widening past the breakpoint closes an open menu.
    await menuButton(page).click()
    await expect(menu).toBeVisible()
    await page.setViewportSize({ width: 1024, height: 844 })
    await expect(menu).toBeHidden()
    await expect(desktopNav(page)).toBeVisible()
    await page.setViewportSize({ width: 390, height: 844 })
    await expect(menuButton(page)).toHaveAttribute('aria-expanded', 'false')
    await expect(menu).toBeHidden()
  })

  test('fits a short 568x320 landscape screen and scrolls inside itself', async ({ page }) => {
    await page.setViewportSize({ width: 568, height: 320 })
    await openStill(page)

    await menuButton(page).click()
    const menu = mobileNav(page)
    await expect(menu).toBeVisible()

    // The menu ends inside the viewport and scrolls rather than overflowing it.
    const geometry = await menu.evaluate((el) => {
      const rect = el.getBoundingClientRect()
      return { bottom: rect.bottom, scrollHeight: el.scrollHeight, clientHeight: el.clientHeight }
    })
    expect(geometry.bottom).toBeLessThanOrEqual(320 + 0.5)
    expect(geometry.scrollHeight).toBeGreaterThan(geometry.clientHeight)

    // The last item is out of view at first, and reachable by scrolling the menu.
    const resume = menu.getByRole('link', { name: /Resume/ })
    await expect(resume).not.toBeInViewport({ ratio: 1 })
    await resume.scrollIntoViewIfNeeded()
    await expect(resume).toBeInViewport({ ratio: 1 })
    expect(await menu.evaluate((el) => el.scrollTop)).toBeGreaterThan(0)
    // Scrolling the menu does not scroll the page behind it.
    expect(await page.evaluate(() => window.scrollY)).toBe(0)

    await menu.getByRole('link', { name: 'Contact' }).click()
    await expect(menu).toBeHidden()
    await expect(page).toHaveURL(/#contact$/)
    await expect(page.locator('#contact-heading')).toBeInViewport()
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0)
  })
})

test.describe('contribution calendar on a narrow screen', () => {
  test.use({ fakeTimers: true })

  const checkMs = 61_000 // one freshness check
  const calendar = (page: Page) => page.getByRole('region', { name: /Contribution calendar/ })
  const scrollState = (page: Page) =>
    calendar(page).evaluate((el) => ({
      left: el.scrollLeft,
      atEnd: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2,
      scrollable: el.scrollWidth > el.clientWidth,
    }))
  const lastDayTitle = (page: Page) => calendar(page).locator('rect > title').last()

  /** Scrolls the region and resolves after the scroll event has been handled. */
  const scrollCalendarTo = (page: Page, left: number) =>
    calendar(page).evaluate(
      (el, x) =>
        new Promise<void>((resolve) => {
          el.addEventListener('scroll', () => resolve(), { once: true })
          el.scrollLeft = x
        }),
      left,
    )

  const nextDay = () => contributionsBody(contributionDays(new Date('2026-11-21T00:00:00Z')))

  async function openCalendar(page: Page) {
    await page.setViewportSize({ width: 390, height: 844 })
    await openStill(page)
    await settleGitHub(page)
    await expect(lastDayTitle(page)).toHaveText(/Friday, November 20, 2026/)
  }

  test('starts at the latest week and keeps a visitor’s scrolled-back position across a refresh', async ({
    page,
    githubMock,
  }) => {
    githubMock.respond('contributions', { body: contributionsBody() }, { body: nextDay() })
    githubMock.respond('events', { body: [] }, { body: eventsBody(new Date('2026-11-20T15:00:30Z')) })
    await openCalendar(page)

    const start = await scrollState(page)
    expect(start.scrollable).toBe(true)
    expect(start.atEnd).toBe(true)

    await scrollCalendarTo(page, 0)
    expect((await scrollState(page)).left).toBe(0)

    await page.clock.fastForward(checkMs)
    await expect.poll(() => githubMock.requests('contributions')).toBe(2)
    await expect(lastDayTitle(page)).toHaveText(/Saturday, November 21, 2026/)

    const after = await scrollState(page)
    expect(after.left).toBe(0)
    expect(after.atEnd).toBe(false)
  })

  test('stays pinned to the latest week across a refresh when the visitor has not scrolled', async ({
    page,
    githubMock,
  }) => {
    githubMock.respond('contributions', { body: contributionsBody() }, { body: nextDay() })
    githubMock.respond('events', { body: [] }, { body: eventsBody(new Date('2026-11-20T15:00:30Z')) })
    await openCalendar(page)
    expect(await scrollState(page)).toMatchObject({ scrollable: true, atEnd: true })

    await page.clock.fastForward(checkMs)
    await expect.poll(() => githubMock.requests('contributions')).toBe(2)
    await expect(lastDayTitle(page)).toHaveText(/Saturday, November 21, 2026/)
    expect(await scrollState(page)).toMatchObject({ atEnd: true })
    await expect(calendar(page).locator('rect').last()).toBeInViewport()
  })
})
