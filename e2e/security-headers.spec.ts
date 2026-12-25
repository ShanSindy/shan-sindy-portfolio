import { readFileSync } from 'node:fs'
import { expect, openHome, test } from './fixtures'

/**
 * The preview server sends no security headers, so this adds the policy from
 * vercel.json to each page and fails on anything the browser would block.
 */

const config = JSON.parse(readFileSync('vercel.json', 'utf8')) as {
  headers: { source: string; headers: { key: string; value: string }[] }[]
}
const policy = config.headers.flatMap((h) => h.headers).find((h) => h.key === 'Content-Security-Policy')!.value

const paths = [
  '/',
  ...['pharmacortex', 'music-city-jersey', 'medibridge', 'dataflowfoundry'].map((s) => `/projects/${s}/`),
]

for (const path of paths) {
  test(`${path} works under the deployed content security policy`, async ({ page }) => {
    const blocked: string[] = []
    page.on('console', (message) => {
      if (/content security policy/i.test(message.text())) blocked.push(message.text())
    })
    await page.route(
      (url) => url.pathname === path,
      async (route) => {
        const response = await route.fetch()
        await route.fulfill({ response, headers: { ...response.headers(), 'content-security-policy': policy } })
      },
    )
    if (path === '/') await openHome(page)
    else await page.goto(path)
    for (const section of await page.locator('main section').all()) await section.scrollIntoViewIfNeeded()
    await expect(page.locator('h1')).toHaveCount(1)
    // The saved-theme script is inline, so it only runs if its hash is allowed.
    await expect(page.locator('html')).toHaveClass(/dark/)
    expect(blocked).toEqual([])
  })
}
