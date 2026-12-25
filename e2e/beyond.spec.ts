import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { categoryOf, places } from '../src/data/travel'
import { expect, openHome, test } from './fixtures'

/**
 * The About section, the skills layout, the wider page and the travel globe,
 * in a real browser (the globe uses WebGL).
 */

const canvas = (page: Page) => page.getByTestId('globe-canvas')
const marker = (page: Page, id: string) => page.locator(`[data-place="${id}"]`)

async function openGlobe(page: Page, { reduced = true, theme = 'dark' as 'dark' | 'light' } = {}) {
  await page.emulateMedia({ reducedMotion: reduced ? 'reduce' : 'no-preference' })
  await page.addInitScript((value) => localStorage.setItem('theme', value), theme)
  await openHome(page)
  await page.locator('#beyond').scrollIntoViewIfNeeded()
  await expect(canvas(page)).toBeVisible()
}

/** Where a marker's centre is, as a fraction of the canvas (0.5, 0.5 is the middle). */
async function markerPosition(page: Page, id: string) {
  const c = (await canvas(page).boundingBox())!
  const m = (await marker(page, id).boundingBox())!
  return { x: (m.x + m.width / 2 - c.x) / c.width, y: (m.y + m.height / 2 - c.y) / c.height }
}

test.describe('About and skills', () => {
  test('About follows the introduction, with the supplied wording', async ({ page }) => {
    await openHome(page)
    const about = page.getByRole('region', { name: 'A little about me' })
    await expect(about).toContainText(
      'I’m Shan Sindy, a computer science graduate from Middle Tennessee State University, based in Nashville, Tennessee.',
    )
    const order = await page.evaluate(() =>
      ['top', 'about', 'projects', 'skills', 'experience', 'github', 'beyond', 'contact'].map(
        (id) => document.getElementById(id)?.getBoundingClientRect().top ?? NaN,
      ),
    )
    expect(order.every((top) => !Number.isNaN(top))).toBe(true)
    expect([...order].sort((a, b) => a - b)).toEqual(order)
  })

  test('keeps five nav items and does not add one per section', async ({ page }) => {
    await openHome(page)
    const nav = page.getByRole('navigation', { name: 'Primary', exact: true })
    await expect(nav.getByRole('link')).toHaveText(['About', 'Projects', 'Skills', 'Experience', 'Contact'])
  })

  test('skills are six readable groups with no badges or proficiency claims', async ({ page }) => {
    await openHome(page)
    const skills = page.locator('#skills')
    await expect(skills.getByRole('heading', { level: 3 })).toHaveText([
      'Programming',
      'Software development',
      'Data engineering',
      'AI and machine learning',
      'Healthcare technology',
      'Supporting development tools',
    ])
    await expect(skills).not.toContainText(/%|expert|advanced|senior|devops/i)
    const smallest = await skills.locator('li li').evaluateAll((els) => Math.min(...els.map((el) => parseFloat(getComputedStyle(el).fontSize))))
    expect(smallest).toBeGreaterThanOrEqual(16)
  })

  test('no club, fitness or hobby references anywhere on the page', async ({ page }) => {
    await openHome(page)
    const text = (await page.locator('body').innerText()).toLowerCase()
    for (const banned of ['nashville sc', 'real madrid', 'chelsea', 'soccer', 'football', 'fitness', 'working out', 'workout']) {
      expect(text).not.toContain(banned)
    }
  })

  test('uses Family Roots, never Heritage, and no longer mentions Ohio', async ({ page }) => {
    await openHome(page)
    const text = (await page.locator('body').innerText()).toLowerCase()
    expect(text).toContain('family roots')
    expect(text).not.toContain('heritage')
    expect(text).not.toContain('ohio')
  })
})

test.describe('width', () => {
  for (const width of [320, 390, 820, 1440, 1920, 2560, 3840]) {
    test(`content uses the window and nothing overflows at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: width > 2000 ? 1440 : 900 })
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await openHome(page)
      const m = await page.evaluate(() => {
        const section = document.querySelector('#projects .page-container')!.getBoundingClientRect()
        const paragraph = Math.max(...[...document.querySelectorAll('#about p:not(.uppercase)')].map((p) => p.getBoundingClientRect().width))
        return {
          overflow: document.documentElement.scrollWidth - window.innerWidth,
          contentWidth: section.width,
          paragraphWidth: paragraph,
          fontSize: parseFloat(getComputedStyle(document.documentElement).fontSize),
        }
      })
      expect(m.overflow).toBeLessThanOrEqual(0)
      if (width >= 2560) expect(m.contentWidth / width).toBeGreaterThan(0.5)
      if (width >= 1920) expect(m.contentWidth).toBeGreaterThan(1400)
      if (width <= 820) expect(m.contentWidth).toBeGreaterThan(width - 100)
      // Reading text keeps a controlled line length, measured in the page's own font size.
      expect(m.paragraphWidth / m.fontSize).toBeLessThan(70)
    })
  }
})

test.describe('travel globe', () => {
  test('loads only when the section approaches, and does not shift the layout', async ({ page }) => {
    const chunks: string[] = []
    page.on('request', (request) => /TravelGlobe/.test(request.url()) && chunks.push(request.url()))
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await openHome(page)
    await page.waitForLoadState('networkidle')
    expect(chunks).toEqual([])
    await expect(canvas(page)).toHaveCount(0)

    const slot = page.locator('#beyond [data-testid="globe-fallback"]').locator('..')
    const before = await slot.boundingBox()
    await page.locator('#beyond').scrollIntoViewIfNeeded()
    await expect(canvas(page)).toBeVisible()
    expect(chunks).toHaveLength(1)
    const after = await canvas(page).locator('xpath=..').boundingBox()
    expect(Math.abs(after!.height - before!.height)).toBeLessThan(2)
  })

  for (const theme of ['dark', 'light'] as const) {
  test(`turns to each place in the ${theme} theme, which ends up centred, labelled and marked selected`, async ({ page }) => {
    await openGlobe(page, { theme })
    for (const place of places) {
      const button = page.getByRole('button', { name: new RegExp(`^${place.name}`) })
      await button.click()
      await expect(button).toHaveAttribute('aria-pressed', 'true')
      await expect.poll(async () => (await markerPosition(page, place.id)).x, { message: place.name }).toBeCloseTo(0.5, 1)
      const position = await markerPosition(page, place.id)
      expect(position.y, place.name).toBeCloseTo(0.5, 1)
      await expect(marker(page, place.id)).toContainText(
        { home: `${place.name} · home`, 'family-roots': `${place.name} · family roots`, explored: place.name }[categoryOf(place)],
      )
      await expect(marker(page, place.id)).toHaveCSS('opacity', '1')
    }
  })
  }

  test('home, family roots and explored markers differ in shape and colour, and Zaxo shows its note', async ({ page }) => {
    await openGlobe(page, { theme: 'light' })
    const kinds: Record<string, string> = { nashville: 'home', zaxo: 'family-roots', toronto: 'explored' }
    const borders: string[] = []
    for (const [id, kind] of Object.entries(kinds)) {
      await page.getByRole('button', { name: new RegExp(`^${id === 'zaxo' ? 'Zaxo' : id === 'toronto' ? 'Toronto' : 'Nashville'}`) }).click()
      await expect(marker(page, id)).toHaveAttribute('data-category', kind)
      await expect(marker(page, id)).toHaveCSS('opacity', '1')
      // Shape: a house or a star inside the ring for home and family roots; a plain ring for places explored.
      await expect(marker(page, id).locator('svg')).toHaveCount(kind === 'explored' ? 0 : 1)
      borders.push(await marker(page, id).locator('span').first().evaluate((el) => getComputedStyle(el).borderTopColor))
    }
    expect(new Set(borders).size).toBe(3)
    await page.getByRole('button', { name: /^Zaxo, Kurdistan/ }).click()
    const note = page.getByText('Where my family comes from.')
    await expect(note).toBeVisible()
    await expect(note).toContainText('Zaxo, Kurdistan')
    await expect(page.getByRole('list', { name: 'Marker key' })).toContainText('Family Roots')
  })

  test('offers exactly the fourteen configured places, in order', async ({ page }) => {
    await openGlobe(page)
    const expected = [
      'Nashville',
      'Zaxo, Kurdistan',
      'New York City',
      'Newark',
      'Atlanta',
      'Sugar Mountain',
      'Gatlinburg',
      'Toronto',
      'Niagara Falls',
      'Osaka',
      'Kyoto',
      'Nara',
      'Tokyo',
      'Dominican Republic',
    ]
    const names = await page.locator('#beyond ul button[aria-pressed]').evaluateAll((els) => els.map((el) => el.querySelector('span:last-child > span')?.textContent))
    expect(names).toEqual(expected)
    await expect(page.locator('#beyond [data-place]')).toHaveCount(14)
    await expect(page.locator('#beyond [data-place="ohio"], #beyond [data-place="japan"]')).toHaveCount(0)
  })

  test('destination subtitles and captions use consistent formatting', async ({ page }) => {
    await openGlobe(page)
    const subtitle = (name: string) =>
      page.locator('#beyond ul button[aria-pressed]').filter({ hasText: name }).locator('.text-muted')
    for (const [name, detail] of [
      ['New York City', 'New York'],
      ['Newark', 'New Jersey'],
      ['Atlanta', 'Georgia'],
      ['Sugar Mountain', 'North Carolina'],
      ['Gatlinburg', 'Tennessee'],
      ['Toronto', 'Canada'],
      ['Kyoto', 'Japan'],
    ]) {
      await expect(subtitle(name)).toHaveText(detail)
    }
    await expect(page.locator('#beyond')).not.toContainText('North Carolina, United States')
    await page.getByRole('button', { name: /^Sugar Mountain/ }).click()
    await expect(page.getByText('Sugar Mountain · North Carolina.', { exact: true })).toBeVisible()
    await expect(marker(page, 'sugar-mountain')).toContainText('Sugar Mountain')
    await expect(marker(page, 'sugar-mountain')).not.toContainText('United States')
    await page.getByRole('button', { name: /^Gatlinburg/ }).click()
    await expect(page.getByText('Gatlinburg · Tennessee.', { exact: true })).toBeVisible()
    await expect(marker(page, 'gatlinburg')).not.toContainText('United States')
  })

  for (const cluster of [
    { name: 'New York City and Newark', ids: ['new-york-city', 'newark'] },
    { name: 'Nashville, Sugar Mountain and Atlanta', ids: ['nashville', 'sugar-mountain', 'atlanta'] },
    { name: 'Nashville, Gatlinburg and Sugar Mountain', ids: ['nashville', 'gatlinburg', 'sugar-mountain'] },
    { name: 'Osaka, Kyoto and Nara', ids: ['osaka', 'kyoto', 'nara'] },
    { name: 'Toronto and Niagara Falls', ids: ['toronto', 'niagara-falls'] },
  ]) {
    test(`${cluster.name} can each be chosen on the globe itself`, async ({ page }) => {
      await openGlobe(page)
      await page.getByRole('button', { name: new RegExp(`^${places.find((p) => p.id === cluster.ids[0])!.name}`) }).click()
      for (const id of cluster.ids) {
        // Every neighbour has its own pointing target, well apart from the others.
        for (const other of cluster.ids.filter((x) => x !== id)) {
          const a = await markerPosition(page, id)
          const b = await markerPosition(page, other)
          const box = (await canvas(page).boundingBox())!
          expect(Math.hypot((a.x - b.x) * box.width, (a.y - b.y) * box.height), `${id} vs ${other}`).toBeGreaterThanOrEqual(18)
        }
        await marker(page, id).click()
        const place = places.find((p) => p.id === id)!
        await expect(page.getByRole('button', { name: new RegExp(`^${place.name}`) })).toHaveAttribute('aria-pressed', 'true')
        await expect(marker(page, id)).toContainText(place.name)
      }
    })
  }

  test('clicking a marker on the globe selects that destination', async ({ page }) => {
    await openGlobe(page)
    await expect(marker(page, 'nashville')).toHaveCSS('opacity', '1')
    await marker(page, 'nashville').click()
    await expect(page.getByRole('button', { name: /^Nashville/ })).toHaveAttribute('aria-pressed', 'true')
    await page.getByRole('button', { name: /^Tokyo/ }).click()
    await expect(marker(page, 'tokyo')).toHaveCSS('opacity', '1')
    await page.getByRole('button', { name: /^Dominican Republic/ }).click()
    await expect(marker(page, 'dominican-republic')).toHaveCSS('opacity', '1')
    await expect(page.getByText(/approximate centre of the country/)).toBeVisible()
  })

  test('the destination list works with the keyboard alone', async ({ page }) => {
    await openGlobe(page)
    const atlanta = page.getByRole('button', { name: /^Atlanta/ })
    await atlanta.focus()
    await page.keyboard.press('Enter')
    await expect(atlanta).toHaveAttribute('aria-pressed', 'true')
    // Sugar Mountain follows Atlanta in the list.
    await page.keyboard.press('Tab')
    await expect(page.getByRole('button', { name: /^Sugar Mountain/ })).toBeFocused()
    await page.keyboard.press('Space')
    await expect(page.getByRole('button', { name: /^Sugar Mountain/ })).toHaveAttribute('aria-pressed', 'true')
    await expect.poll(async () => (await markerPosition(page, 'sugar-mountain')).x).toBeCloseTo(0.5, 1)
  })

  test('dragging turns the globe, and the globe leaves vertical touch scrolling to the page', async ({ page }) => {
    await openGlobe(page)
    const before = await markerPosition(page, 'nashville')
    const box = (await canvas(page).boundingBox())!
    await page.mouse.move(box.x + box.width / 2, box.y + box.height * 0.8)
    await page.mouse.down()
    await page.mouse.move(box.x + box.width / 2 + 120, box.y + box.height * 0.8, { steps: 8 })
    await page.mouse.up()
    const after = await markerPosition(page, 'nashville')
    expect(after.x).toBeGreaterThan(before.x + 0.1)
    await expect(page.locator('#beyond .touch-pan-y')).toHaveCSS('touch-action', 'pan-y')
  })

  test('with reduced motion it never spins and offers no rotation control', async ({ page }) => {
    await openGlobe(page, { reduced: true })
    await expect(page.getByRole('button', { name: /rotation/i })).toHaveCount(0)
    const before = await markerPosition(page, 'nashville')
    await page.waitForTimeout(1200)
    expect(await markerPosition(page, 'nashville')).toEqual(before)
  })

  test('spins slowly by default, can be paused and resumed, and rests when selecting a place', async ({ page }) => {
    await openGlobe(page, { reduced: false })
    const pause = page.getByRole('button', { name: 'Pause rotation' })
    await expect(pause).toHaveAttribute('aria-pressed', 'true')
    const a = await markerPosition(page, 'nashville')
    await expect.poll(async () => Math.abs((await markerPosition(page, 'nashville')).x - a.x), { timeout: 6000 }).toBeGreaterThan(0.005)
    await pause.click()
    await expect(page.getByRole('button', { name: 'Resume rotation' })).toHaveAttribute('aria-pressed', 'false')
    const b = await markerPosition(page, 'nashville')
    await page.waitForTimeout(700)
    expect(await markerPosition(page, 'nashville')).toEqual(b)
    await page.getByRole('button', { name: 'Resume rotation' }).click()
    await expect(page.getByRole('button', { name: 'Pause rotation' })).toBeVisible()
    // Choosing a place takes over from the spin.
    await page.getByRole('button', { name: /^Atlanta/ }).click()
    await expect(page.getByRole('button', { name: 'Resume rotation' })).toBeVisible()
  })

  test('stops drawing while it is scrolled out of view', async ({ page }) => {
    await openGlobe(page, { reduced: false })
    await expect(page.getByRole('button', { name: 'Pause rotation' })).toBeVisible()
    const draws = await page.evaluate(() => {
      const el = document.querySelector('[data-place="nashville"]') as HTMLElement
      ;(window as unknown as { __moves: number }).__moves = 0
      new MutationObserver(() => (window as unknown as { __moves: number }).__moves++).observe(el, { attributes: true, attributeFilter: ['style'] })
      return true
    })
    expect(draws).toBe(true)
    await page.waitForTimeout(500)
    const visibleMoves = await page.evaluate(() => (window as unknown as { __moves: number }).__moves)
    expect(visibleMoves).toBeGreaterThan(5)
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    await page.waitForTimeout(400)
    const mark = await page.evaluate(() => (window as unknown as { __moves: number }).__moves)
    await page.waitForTimeout(800)
    expect(await page.evaluate(() => (window as unknown as { __moves: number }).__moves)).toBe(mark)
  })

  test('without WebGL shows a plain explanation and the working destination list', async ({ page }) => {
    const errors: string[] = []
    page.on('console', (message) => message.type() === 'error' && errors.push(message.text()))
    page.on('pageerror', (error) => errors.push(String(error)))
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
        return /webgl/.test(type) ? null : (original as (...args: unknown[]) => unknown).call(this, type, ...rest)
      } as typeof original
    })
    await openHome(page)
    await page.locator('#beyond').scrollIntoViewIfNeeded()
    await expect(page.getByTestId('globe-fallback')).toContainText('needs WebGL')
    await expect(canvas(page)).toHaveCount(0)
    await page.getByRole('button', { name: /^Zaxo, Kurdistan/ }).click()
    await expect(page.getByText('Where my family comes from.')).toBeVisible()
    expect(errors).toEqual([])
  })

  for (const theme of ['dark', 'light'] as const) {
    for (const viewport of [
      { name: 'phone', width: 390, height: 844 },
      { name: 'tablet', width: 820, height: 1180 },
      { name: 'desktop', width: 1440, height: 900 },
      { name: '4K', width: 3840, height: 2160 },
    ]) {
      test(`renders in the ${theme} theme at ${viewport.name} with no errors, overflow or axe violations`, async ({ page }) => {
        const errors: string[] = []
        page.on('console', (message) => message.type() === 'error' && errors.push(message.text()))
        page.on('pageerror', (error) => errors.push(String(error)))
        await page.setViewportSize(viewport)
        await openGlobe(page, { theme })
        await expect(page.locator('html')).toHaveClass(theme === 'dark' ? /\bdark\b/ : /^(?!.*\bdark\b)/)
        const box = (await canvas(page).boundingBox())!
        expect(box.width).toBeGreaterThan(Math.min(viewport.width - 60, 300))
        expect(Math.abs(box.width - box.height)).toBeLessThan(2)

        // The globe draws something: an empty canvas compresses to a tiny PNG, a drawn globe does not.
        const picture = await canvas(page).screenshot()
        expect(picture.length).toBeGreaterThan(8000)

        // Switching theme rebuilds the globe without errors.
        await page.getByRole('button', { name: /theme/i }).click()
        await expect(canvas(page)).toBeVisible()

        const { violations } = await new AxeBuilder({ page })
          .include('#beyond')
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze()
        expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([])
        expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)
        expect(errors).toEqual([])
      })
    }
  }
})
