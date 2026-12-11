import { expect, FIXED_NOW, openHome, test } from './fixtures'

test('serves the production build with mocked GitHub data and a fixed clock @smoke', async ({ page, githubMock }) => {
  await openHome(page)
  expect(await page.evaluate(() => Date.now())).toBe(FIXED_NOW.getTime())
  await page.locator('#github').scrollIntoViewIfNeeded()
  await expect(page.getByRole('status').filter({ hasText: 'GitHub contribution activity loaded.' })).toBeAttached()
  expect(githubMock.requests('contributions')).toBe(1)
  // Repository cards are off by default, so their data is never requested.
  expect(githubMock.requests('repos')).toBe(0)
})
