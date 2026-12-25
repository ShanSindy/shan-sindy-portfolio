import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { places } from '../src/data/travel'
import { expect, openHome, test } from './fixtures'

/**
 * Zoom controls on the travel globe: the buttons, their limits, reset, pinch,
 * keyboard use, marker accuracy at every level, and the no-WebGL fallback.
 */

const wrap = (page: Page) => page.locator('#beyond .touch-pan-y')
const canvas = (page: Page) => page.getByTestId('globe-canvas')
const marker = (page: Page, id: string) => page.locator(`[data-place="${id}"]`)
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const zoomOf = async (page: Page) => Number(await wrap(page).getAttribute('data-zoom'))

async function openGlobe(page: Page, { reduced = true, theme = 'dark' as 'dark' | 'light' } = {}) {
  await page.emulateMedia({ reducedMotion: reduced ? 'reduce' : 'no-preference' })
  await page.addInitScript((value) => localStorage.setItem('theme', value), theme)
  await openHome(page)
  await page.locator('#beyond').scrollIntoViewIfNeeded()
  await expect(canvas(page)).toBeVisible()
}

async function centre(page: Page, id: string) {
  const c = (await canvas(page).boundingBox())!
  const m = (await marker(page, id).boundingBox())!
  return { x: (m.x + m.width / 2 - c.x) / c.width, y: (m.y + m.height / 2 - c.y) / c.height, size: c.width }
}

/** On-screen distance in pixels between two markers. */
async function gap(page: Page, a: string, b: string) {
  const p = await centre(page, a)
  const q = await centre(page, b)
  return Math.hypot((p.x - q.x) * p.size, (p.y - q.y) * p.size)
}

test.describe('zoom controls', () => {
  test('three labelled buttons sit in the bottom-right corner of the globe', async ({ page }) => {
    await openGlobe(page)
    const group = page.getByRole('group', { name: 'Globe zoom controls' })
    await expect(group.getByRole('button')).toHaveCount(3)
    for (const name of ['Zoom in', 'Zoom out', 'Reset view']) await expect(button(page, name)).toBeVisible()
    const frame = (await wrap(page).boundingBox())!
    const box = (await group.boundingBox())!
    expect(frame.x + frame.width - (box.x + box.width)).toBeLessThan(20)
    expect(frame.y + frame.height - (box.y + box.height)).toBeLessThan(20)
    expect(box.width).toBeLessThan(60)
    for (const name of ['Zoom in', 'Zoom out', 'Reset view']) {
      const b = (await button(page, name).boundingBox())!
      expect(Math.min(b.width, b.height)).toBeGreaterThanOrEqual(40)
    }
  })

  test('starts at 100% with zoom out disabled', async ({ page }) => {
    await openGlobe(page)
    expect(await zoomOf(page)).toBe(1)
    await expect(button(page, 'Zoom out')).toBeDisabled()
    await expect(button(page, 'Zoom in')).toBeEnabled()
    await expect(button(page, 'Reset view')).toBeEnabled()
    await expect(page.getByRole('status').filter({ hasText: 'Zoom' })).toHaveText('Zoom 100%')
  })

  test('zooming in and out steps through bounded levels and disables each button at its limit', async ({ page }) => {
    await openGlobe(page)
    for (const expected of [1.6, 2.5, 4]) {
      await button(page, 'Zoom in').click()
      expect(await zoomOf(page)).toBeCloseTo(expected, 2)
    }
    await expect(button(page, 'Zoom in')).toBeDisabled()
    await expect(button(page, 'Zoom out')).toBeEnabled()
    await expect(page.getByRole('status').filter({ hasText: 'Zoom' })).toHaveText('Zoom 400%')
    for (const expected of [2.5, 1.6, 1]) {
      await button(page, 'Zoom out').click()
      expect(await zoomOf(page)).toBeCloseTo(expected, 2)
    }
    await expect(button(page, 'Zoom out')).toBeDisabled()
    await expect(button(page, 'Zoom in')).toBeEnabled()
  })

  test('the map really magnifies: places move further apart at every step', async ({ page }) => {
    await openGlobe(page)
    await page.getByRole('button', { name: /^Atlanta/ }).click()
    // Chips are nudged apart to stay separate, so compare growth rather than an exact ratio.
    const settled = async () => {
      let last = -1
      await expect
        .poll(async () => {
          const now = await gap(page, 'atlanta', 'toronto')
          const same = Math.abs(now - last) < 0.5
          last = now
          return same
        })
        .toBe(true)
      return last
    }
    const sizes = [await settled()]
    for (let i = 0; i < 3; i++) {
      await button(page, 'Zoom in').click()
      sizes.push(await settled())
    }
    for (let i = 1; i < sizes.length; i++) expect(sizes[i]).toBeGreaterThan(sizes[i - 1] * 1.1)
    expect(sizes[3]).toBeGreaterThan(sizes[0] * 2)
  })

  test('with motion allowed, the zoom eases to its target and settles', async ({ page }) => {
    await openGlobe(page, { reduced: false })
    await page.getByRole('button', { name: 'Pause rotation' }).click()
    await page.getByRole('button', { name: /^Atlanta/ }).click()
    await page.waitForTimeout(1300)
    const base = await gap(page, 'atlanta', 'toronto')
    await button(page, 'Zoom in').click()
    await button(page, 'Zoom in').click()
    await button(page, 'Zoom in').click()
    await page.waitForTimeout(2000)
    expect(await gap(page, 'atlanta', 'toronto')).toBeGreaterThan(base * 2)
    expect(await zoomOf(page)).toBeCloseTo(4, 2)
  })

  test('reset restores the original orientation, the zoom and the home selection', async ({ page }) => {
    await openGlobe(page)
    const start = await centre(page, 'nashville')
    await page.getByRole('button', { name: /^Zaxo, Kurdistan/ }).click()
    await button(page, 'Zoom in').click()
    await button(page, 'Zoom in').click()
    const box = (await canvas(page).boundingBox())!
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.down()
    await page.mouse.move(box.x + box.width / 2 + 90, box.y + box.height / 2 + 40, { steps: 6 })
    await page.mouse.up()
    expect(await zoomOf(page)).toBeCloseTo(2.5, 2)

    await button(page, 'Reset view').click()
    expect(await zoomOf(page)).toBe(1)
    await expect(button(page, 'Zoom out')).toBeDisabled()
    await expect(page.getByRole('button', { name: /^Nashville/ })).toHaveAttribute('aria-pressed', 'true')
    const after = await centre(page, 'nashville')
    expect(after.x).toBeCloseTo(start.x, 2)
    expect(after.y).toBeCloseTo(start.y, 2)
    expect(after.x).toBeCloseTo(0.5, 1)
  })

  test('reset also works when home is already selected but the globe was dragged and zoomed', async ({ page }) => {
    await openGlobe(page)
    await button(page, 'Zoom in').click()
    const box = (await canvas(page).boundingBox())!
    await page.mouse.move(box.x + box.width / 2, box.y + box.height * 0.8)
    await page.mouse.down()
    await page.mouse.move(box.x + box.width / 2 + 150, box.y + box.height * 0.8, { steps: 6 })
    await page.mouse.up()
    expect((await centre(page, 'nashville')).x).toBeGreaterThan(0.6)
    await button(page, 'Reset view').click()
    expect(await zoomOf(page)).toBe(1)
    expect((await centre(page, 'nashville')).x).toBeCloseTo(0.5, 1)
  })

  for (const level of [1, 1.6, 2.5, 4]) {
    test(`every place centres, labelled and individually pointable at ${level * 100}%`, async ({ page }) => {
      await openGlobe(page)
      while ((await zoomOf(page)) < level - 0.01) await button(page, 'Zoom in').click()
      for (const place of places) {
        await page.getByRole('button', { name: new RegExp(`^${place.name}`) }).click()
        const p = await centre(page, place.id)
        expect(p.x, place.name).toBeCloseTo(0.5, 1)
        expect(p.y, place.name).toBeCloseTo(0.5, 1)
        await expect(marker(page, place.id)).toContainText(place.name)
      }
    })
  }

  test('close cities stay individually selectable on the globe at maximum zoom', async ({ page }) => {
    await openGlobe(page)
    for (let i = 0; i < 3; i++) await button(page, 'Zoom in').click()
    for (const ids of [['new-york-city', 'newark'], ['osaka', 'kyoto', 'nara'], ['nashville', 'sugar-mountain', 'atlanta'], ['nashville', 'gatlinburg', 'sugar-mountain']]) {
      await page.getByRole('button', { name: new RegExp(`^${places.find((p) => p.id === ids[0])!.name}`) }).click()
      for (const id of ids) {
        for (const other of ids.filter((x) => x !== id)) expect(await gap(page, id, other)).toBeGreaterThanOrEqual(18)
        await marker(page, id).click()
        await expect(page.getByRole('button', { name: new RegExp(`^${places.find((p) => p.id === id)!.name}`) })).toHaveAttribute('aria-pressed', 'true')
      }
    }
  })

  test('pinching with two fingers zooms, one finger still turns the globe, and vertical scrolling is left to the page', async ({ page }) => {
    await openGlobe(page)
    await expect(wrap(page)).toHaveCSS('touch-action', 'pan-y')
    const box = (await wrap(page).boundingBox())!
    const cx = box.x + box.width / 2
    const cy = box.y + box.height / 2
    const fire = (type: string, id: number, x: number, y: number) =>
      wrap(page).evaluate(
        (el, [t, i, px, py]) =>
          el.dispatchEvent(new PointerEvent(t as string, { pointerId: i as number, pointerType: 'touch', isPrimary: i === 1, clientX: px as number, clientY: py as number, bubbles: true, cancelable: true })),
        [type, id, x, y] as const,
      )
    // Spread two fingers from 100px apart to 200px apart.
    await fire('pointerdown', 1, cx - 50, cy)
    await fire('pointerdown', 2, cx + 50, cy)
    await fire('pointermove', 1, cx - 75, cy)
    await fire('pointermove', 2, cx + 75, cy)
    await fire('pointermove', 1, cx - 100, cy)
    await fire('pointermove', 2, cx + 100, cy)
    expect(await zoomOf(page)).toBeCloseTo(2, 1)
    await fire('pointerup', 1, cx - 100, cy)
    await fire('pointerup', 2, cx + 100, cy)
    // Pinching in again is bounded by the minimum.
    await fire('pointerdown', 1, cx - 100, cy)
    await fire('pointerdown', 2, cx + 100, cy)
    await fire('pointermove', 1, cx - 5, cy)
    await fire('pointermove', 2, cx + 5, cy)
    expect(await zoomOf(page)).toBe(1)
    await fire('pointerup', 1, cx, cy)
    await fire('pointerup', 2, cx, cy)
    await expect(button(page, 'Zoom out')).toBeDisabled()

    // One finger dragging sideways still turns the globe.
    const before = await centre(page, 'nashville')
    await fire('pointerdown', 3, cx, cy + 100)
    await fire('pointermove', 3, cx + 60, cy + 100)
    await fire('pointermove', 3, cx + 120, cy + 100)
    await fire('pointerup', 3, cx + 120, cy + 100)
    expect((await centre(page, 'nashville')).x).toBeGreaterThan(before.x + 0.05)
  })

  test('works with the keyboard alone, with a visible focus ring', async ({ page }) => {
    await openGlobe(page)
    const zoomIn = button(page, 'Zoom in')
    await zoomIn.focus()
    await page.keyboard.press('Enter')
    expect(await zoomOf(page)).toBeCloseTo(1.6, 2)
    await page.keyboard.press('Space')
    expect(await zoomOf(page)).toBeCloseTo(2.5, 2)
    const ring = await zoomIn.evaluate((el) => {
      const style = getComputedStyle(el)
      return { style: style.outlineStyle, width: parseFloat(style.outlineWidth) }
    })
    // Tab order: in, out, reset.
    await page.keyboard.press('Tab')
    await expect(button(page, 'Zoom out')).toBeFocused()
    await page.keyboard.press('Enter')
    expect(await zoomOf(page)).toBeCloseTo(1.6, 2)
    await page.keyboard.press('Tab')
    await expect(button(page, 'Reset view')).toBeFocused()
    await page.keyboard.press('Space')
    expect(await zoomOf(page)).toBe(1)
    expect(ring.style).not.toBe('none')
    expect(ring.width).toBeGreaterThanOrEqual(2)
  })

  test('a destination chosen while zoomed in keeps the zoom', async ({ page }) => {
    await openGlobe(page)
    await button(page, 'Zoom in').click()
    await page.getByRole('button', { name: /^Tokyo/ }).click()
    expect(await zoomOf(page)).toBeCloseTo(1.6, 2)
    expect((await centre(page, 'tokyo')).x).toBeCloseTo(0.5, 1)
  })

  test('without WebGL there are no zoom controls and the list still works', async ({ page }) => {
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
        return /webgl/.test(type) ? null : (original as (...args: unknown[]) => unknown).call(this, type, ...rest)
      } as typeof original
    })
    await openHome(page)
    await page.locator('#beyond').scrollIntoViewIfNeeded()
    await expect(page.getByTestId('globe-fallback')).toContainText('needs WebGL')
    await expect(page.getByRole('group', { name: 'Globe zoom controls' })).toHaveCount(0)
    await page.getByRole('button', { name: /^Kyoto/ }).click()
    await expect(page.getByText('Kyoto · Japan.')).toBeVisible()
  })

  for (const theme of ['dark', 'light'] as const) {
    test(`controls and the zoomed globe have no axe violations or errors in the ${theme} theme`, async ({ page }) => {
      const errors: string[] = []
      page.on('console', (message) => message.type() === 'error' && errors.push(message.text()))
      page.on('pageerror', (error) => errors.push(String(error)))
      await openGlobe(page, { theme })
      for (const stage of ['100%', '160%', '400%']) {
        if (stage === '160%') await button(page, 'Zoom in').click()
        if (stage === '400%') {
          await button(page, 'Zoom in').click()
          await button(page, 'Zoom in').click()
        }
        const { violations } = await new AxeBuilder({ page })
          .include('#beyond')
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze()
        expect(violations.map((v) => `${stage} ${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([])
        const picture = await canvas(page).screenshot()
        expect(picture.length, `${stage} canvas is drawn`).toBeGreaterThan(8000)
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)
      expect(errors).toEqual([])
    })
  }
})

test('the zoom controls scroll underneath the sticky header, not over it', async ({ page }) => {
  await openGlobe(page)
  const controls = page.getByRole('group', { name: 'Globe zoom controls' })
  await controls.evaluate((el) => window.scrollBy({ top: el.getBoundingClientRect().top - 10, behavior: 'instant' }))
  const onTop = await controls.evaluate((el) => {
    const box = el.getBoundingClientRect()
    return document.elementFromPoint(box.x + box.width / 2, 30)?.closest('header') !== null
  })
  expect(onTop).toBe(true)
})
