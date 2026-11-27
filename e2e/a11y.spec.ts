import AxeBuilder from '@axe-core/playwright'
import type { Locator, Page } from '@playwright/test'
import { expect, hold, openHome, test } from './fixtures'

/**
 * Accessibility checks in a real browser: axe scans (WCAG 2.1 A/AA) of the
 * whole page in both themes, keyboard operation, the mobile menu, reduced
 * motion and the GitHub Activity status messages.
 */

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']
const BRAND_LINK = 'a[href$="#top"]'

/**
 * Known, reported defects, deferred to PR #15. Nothing is excluded from the
 * scan: each scan must find exactly these violations, so any new violation
 * fails, and fixing one fails too until it is removed from this list.
 *
 * label-content-name-mismatch (WCAG 2.5.3, serious): the header brand link
 * shows "SS Shan Sindy" (the "SS" mark is aria-hidden but visible) while its
 * accessible name is "Shan Sindy, back to top", which does not contain the
 * visible text.
 */
const KNOWN_VIOLATIONS = [{ rule: 'label-content-name-mismatch', targets: [BRAND_LINK] }]

/** Runs axe and compares the violations (rule and targets) with the known list. */
async function expectOnlyKnownViolations(page: Page, label: string, { soft = false } = {}) {
  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze()
  const found = results.violations.map((v) => ({
    rule: v.id,
    targets: v.nodes.map((node) => node.target.join(' ')),
  }))
  // The full details, in the report, for anything unexpected.
  const details = results.violations.flatMap((v) => [
    `${v.id} (${v.impact}): ${v.help}`,
    ...v.nodes.map((node) => `  ${node.target.join(' ')}: ${node.failureSummary}`),
  ])
  const check = soft ? expect.soft : expect
  check(found, [`axe violations (${label}):`, ...details].join('\n')).toEqual(KNOWN_VIOLATIONS)
}

/**
 * Content that motion fades in (Reveal and the hero entrance): motion writes an
 * inline opacity on it. Decorative, aria-hidden layers (the hero backdrop
 * settles at 0.9 on purpose) are not content and are left out.
 */
const revealSelector = 'main [style*="opacity"]:not([aria-hidden="true"])'

/**
 * Tags each faded-in element once and returns a locator per element. A plain
 * nth() locator is resolved again on every check, so if the matching set
 * changes order while the page settles it can point at a different element.
 */
async function revealElements(page: Page) {
  const count = await page.evaluate((selector) => {
    const elements = document.querySelectorAll(selector)
    elements.forEach((el, i) => el.setAttribute('data-e2e-reveal', String(i)))
    return elements.length
  }, revealSelector)
  return Array.from({ length: count }, (_, i) => page.locator(`[data-e2e-reveal="${i}"]`))
}

/**
 * Scrolls every Reveal wrapper into view and waits until each has finished
 * fading in, so axe sees the page as a visitor does after scrolling through.
 */
async function revealEverything(page: Page) {
  const reveals = await revealElements(page)
  expect(reveals.length).toBeGreaterThan(0)
  for (const el of reveals) {
    await centerInView(el)
    // Wait for the fade to start before moving on, so a fast scroll never
    // passes an element before its intersection observer has seen it. WebKit
    // on a CI runner can take several seconds to start a fade, so allow 15 s.
    await expect
      .poll(() => el.evaluate((node) => getComputedStyle(node).opacity), { timeout: 15_000 })
      .not.toBe('0')
  }
  await expectSettled(page, 'main')
  await page.evaluate(() => window.scrollTo(0, 0))
}

/** Waits for running CSS transitions (such as theme color changes) to finish. */
async function expectTransitionsFinished(page: Page) {
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((animation) => animation instanceof CSSTransition)
        .map((animation) => animation.finished.catch(() => undefined)),
    ),
  )
}

/** Waits until every faded-in element inside `scope` is fully opaque. */
async function expectSettled(page: Page, scope: string) {
  await expect
    .poll(
      () =>
        page.evaluate(
          (selector) =>
            Array.from(document.querySelectorAll(selector)).filter(
              (el) => getComputedStyle(el).opacity !== '1',
            ).length,
          `${scope} [style*="opacity"]:not([aria-hidden="true"])`,
        ),
      { message: `every faded-in element in ${scope} is fully opaque` },
    )
    .toBe(0)
}

/**
 * Scrolls an element to the middle of the viewport. scrollIntoViewIfNeeded is
 * not enough: an element left at the bottom edge can sit inside Reveal's -8%
 * viewport margin and never count as "in view".
 */
async function centerInView(locator: Locator) {
  await locator.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
}

/** Waits for both GitHub sources to load (status region text). */
async function expectGitHubLoaded(page: Page) {
  await expect(page.locator('#github [role="status"]')).toHaveText(
    'GitHub contribution activity loaded. Featured repositories loaded.',
  )
}

test('axe scan of the full page in dark and light themes @smoke', async ({ page }) => {
  // Walks through every animated element; WebKit on CI needs more than 30 s.
  test.slow()
  await openHome(page)
  await expect(page.locator('html')).toHaveClass(/\bdark\b/)
  await page.locator('#github').scrollIntoViewIfNeeded()
  await expectGitHubLoaded(page)
  await revealEverything(page)
  await expectTransitionsFinished(page)
  // Soft, so the light theme is still scanned and reported when dark fails.
  await expectOnlyKnownViolations(page, 'dark theme', { soft: true })

  // Switch with the real toggle; the choice is saved for the next visit.
  const toggle = page.getByRole('button', { name: 'Light theme' })
  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('html')).not.toHaveClass(/\bdark\b/)
  expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe('light')
  // Colors fade between themes; measure contrast once they have settled.
  await expectTransitionsFinished(page)
  await expectOnlyKnownViolations(page, 'light theme', { soft: true })
})

test('keyboard: skip link, header tab order and visible focus', async ({ page }) => {
  await openHome(page)

  const hasVisibleFocus = () =>
    page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null
      if (!el) return false
      const style = getComputedStyle(el)
      const outline = style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) > 0
      const ring = style.boxShadow !== 'none'
      return outline || ring
    })

  // The first Tab lands on the skip link, which becomes visible.
  await page.keyboard.press('Tab')
  const skip = page.getByRole('link', { name: 'Skip to main content' })
  await expect(skip).toBeFocused()
  await expect(skip).toBeInViewport()
  expect(await hasVisibleFocus(), 'skip link shows a focus indicator').toBe(true)

  // Enter moves focus to <main>.
  await page.keyboard.press('Enter')
  await expect(page.locator('#main')).toBeFocused()
  await expect(page).toHaveURL(/#main$/)

  // From the top again: brand link, every primary nav link, then the header actions.
  await page.goto('/')
  await expect(page.getByRole('banner')).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(skip).toBeFocused()

  const primary = page.getByRole('navigation', { name: 'Primary', exact: true })
  const expected = [
    page.getByRole('link', { name: /back to top/ }),
    ...['About', 'Projects', 'GitHub', 'Skills', 'Experience', 'Education', 'Contact'].map((name) =>
      primary.getByRole('link', { name, exact: true }),
    ),
    page.getByRole('banner').getByRole('link', { name: 'GitHub profile (opens in a new tab)' }),
    page.getByRole('banner').getByRole('link', { name: /^Resume/ }),
    page.getByRole('button', { name: 'Light theme' }),
  ]
  for (const target of expected) {
    await page.keyboard.press('Tab')
    await expect(target).toBeFocused()
  }
  expect(await hasVisibleFocus(), 'theme toggle shows a focus indicator').toBe(true)

  // The toggle works from the keyboard and reports its state.
  const toggle = page.getByRole('button', { name: 'Light theme' })
  await expect(toggle).toHaveAttribute('aria-pressed', 'false')
  await page.keyboard.press('Enter')
  await expect(toggle).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('html')).not.toHaveClass(/\bdark\b/)
  await expect(toggle).toBeFocused()

  // A nav link keeps a visible indicator too.
  await page.keyboard.press('Shift+Tab')
  await page.keyboard.press('Shift+Tab')
  await page.keyboard.press('Shift+Tab')
  await expect(primary.getByRole('link', { name: 'Contact', exact: true })).toBeFocused()
  expect(await hasVisibleFocus(), 'nav link shows a focus indicator').toBe(true)
})

test.describe('mobile menu at 390x844', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('aria-expanded toggles, Escape returns focus, tabbing out closes the menu', async ({ page }) => {
    await openHome(page)
    const button = page.getByRole('button', { name: 'Menu' })
    const menu = page.locator('#mobile-menu')

    await expect(button).toHaveAttribute('aria-expanded', 'false')
    await expect(button).toHaveAttribute('aria-controls', 'mobile-menu')
    await expect(menu).toBeHidden()

    // Open with the keyboard.
    await button.focus()
    await page.keyboard.press('Enter')
    await expect(button).toHaveAttribute('aria-expanded', 'true')
    await expect(menu).toBeVisible()
    await expect(page.getByRole('navigation', { name: 'Primary, mobile' })).toBeVisible()

    // Escape closes it and returns focus to the button.
    await page.keyboard.press('Tab')
    await expect(menu.getByRole('link', { name: 'About', exact: true })).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(button).toHaveAttribute('aria-expanded', 'false')
    await expect(menu).toBeHidden()
    await expect(button).toBeFocused()

    // Reopen and tab past the last item: focus leaves the header and the menu closes.
    await page.keyboard.press('Enter')
    await expect(button).toHaveAttribute('aria-expanded', 'true')
    const focusables = menu.locator('a')
    const n = await focusables.count()
    for (let i = 0; i < n; i++) {
      await page.keyboard.press('Tab')
      await expect(focusables.nth(i)).toBeFocused()
    }
    await page.keyboard.press('Tab')
    await expect(button).toHaveAttribute('aria-expanded', 'false')
    await expect(menu).toBeHidden()
    expect(
      await page.evaluate(() => !!document.activeElement && !document.querySelector('header')!.contains(document.activeElement)),
      'focus moved past the header',
    ).toBe(true)
  })

  test('axe scan with the menu open', async ({ page }) => {
    await openHome(page)
    const button = page.getByRole('button', { name: 'Menu' })
    await button.click()
    await expect(button).toHaveAttribute('aria-expanded', 'true')
    await expect(page.getByRole('navigation', { name: 'Primary, mobile' })).toBeVisible()
    // Let the hero entrance finish, so contrast is measured on settled text.
    await expectSettled(page, '#top')
    await expectTransitionsFinished(page)
    await expectOnlyKnownViolations(page, 'mobile menu open, dark theme')
  })
})

test('reduced motion: revealed content appears without a transform @smoke', async ({ page }) => {
  // Walks through every animated element; WebKit on CI needs more than 30 s.
  test.slow()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openHome(page)
  // The repository cards are Reveal elements too, and only exist once loaded.
  await page.locator('#github').scrollIntoViewIfNeeded()
  await expectGitHubLoaded(page)
  const reveals = await revealElements(page)
  expect(reveals.length).toBeGreaterThan(0)

  for (const el of reveals) {
    await centerInView(el)
    await expect(el).toBeVisible()
    await expect(el).toHaveCSS('opacity', '1')
  }

  const transforms = await page.evaluate((selector) => {
    const identity = new Set(['none', 'matrix(1, 0, 0, 1, 0, 0)'])
    return Array.from(document.querySelectorAll(selector))
      .map((el) => ({ transform: getComputedStyle(el).transform, element: el.outerHTML.slice(0, 120) }))
      .filter(({ transform }) => !identity.has(transform))
  }, revealSelector)
  expect(transforms, 'Reveal elements with a non-identity transform').toEqual([])
})

test.describe('GitHub Activity status and retry', () => {
  test('loading is announced in a single status region', async ({ page, githubMock }) => {
    const contributions = hold()
    const repos = hold()
    githubMock.respond('contributions', { gate: contributions.gate })
    githubMock.respond('repos', { gate: repos.gate })

    await openHome(page)
    await page.locator('#github').scrollIntoViewIfNeeded()
    const status = page.locator('#github [role="status"]')
    await expect(status).toHaveCount(1)
    await expect(status).toHaveText('Loading GitHub contribution activity. Loading featured repositories.')
    await expect.poll(() => githubMock.requests('contributions')).toBe(1)

    // Mark the node, so we can check it is the same element after the update.
    await status.evaluate((el) => el.setAttribute('data-a11y-marker', 'original'))

    contributions.release()
    repos.release()
    await expectGitHubLoaded(page)
    await expect(page.locator('[role="status"][data-a11y-marker="original"]')).toHaveCount(1)
    await expect(page.locator('#github [role="status"]')).toHaveCount(1)
  })

  test('contributions error: keyboard "Try again" retries only that source', async ({ page, githubMock }) => {
    githubMock.respond('contributions', { status: 500 })

    await openHome(page)
    await page.locator('#github').scrollIntoViewIfNeeded()
    const status = page.locator('#github [role="status"]')
    await expect(status).toHaveText(
      'GitHub contribution activity is unavailable. Featured repositories loaded.',
    )
    await status.evaluate((el) => el.setAttribute('data-a11y-marker', 'original'))
    expect(githubMock.requests('contributions')).toBe(1)
    expect(githubMock.requests('repos')).toBe(1)

    const retry = page.locator('#github').getByRole('button', { name: 'Try again' })
    await expect(retry).toHaveCount(1)
    await expect(retry).toBeVisible()

    // Reach the button by keyboard: focus the preceding link, then Tab.
    await page.locator('#github').getByRole('link', { name: /View GitHub Profile/ }).focus()
    await page.keyboard.press('Tab')
    await expect(retry).toBeFocused()
    await page.keyboard.press('Enter')

    await expectGitHubLoaded(page)
    expect(githubMock.requests('contributions')).toBe(2)
    expect(githubMock.requests('repos')).toBe(1)
    await expect(page.locator('#github').getByRole('button', { name: 'Try again' })).toHaveCount(0)
    await expect(page.locator('[role="status"][data-a11y-marker="original"]')).toHaveCount(1)
  })

  test('error state with both sources failing has no new axe violations', async ({ page, githubMock }) => {
    githubMock.respond('contributions', { status: 500 })
    githubMock.respond('repos', { networkError: true })
    await openHome(page)
    await page.locator('#github').scrollIntoViewIfNeeded()
    await expect(page.locator('#github [role="status"]')).toHaveText(
      'GitHub contribution activity is unavailable. Featured repositories couldn’t be loaded.',
    )
    await expect(page.locator('#github').getByRole('button', { name: 'Try again' })).toHaveCount(2)
    await revealEverything(page)
    await expectTransitionsFinished(page)
    await expectOnlyKnownViolations(page, 'GitHub error states, dark theme')
  })
})
