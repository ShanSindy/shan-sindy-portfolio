import { describe, expect, it } from 'vitest'
import { injectSiteMeta, resolveSiteUrl, robotsTxt, sitemapXml } from './siteMeta'

const html = '<html><head><title>x</title></head><body></body></html>'

describe('resolveSiteUrl', () => {
  it('prefers SITE_URL and strips trailing slashes', () => {
    expect(resolveSiteUrl({ SITE_URL: 'https://example.com/', VERCEL_PROJECT_PRODUCTION_URL: 'v.app' })).toBe(
      'https://example.com',
    )
  })

  it('adds https to the Vercel production host', () => {
    expect(resolveSiteUrl({ VERCEL_PROJECT_PRODUCTION_URL: 'shan.vercel.app' })).toBe('https://shan.vercel.app')
  })

  it('returns undefined when nothing is set or the value is not https', () => {
    expect(resolveSiteUrl({})).toBeUndefined()
    expect(resolveSiteUrl({ SITE_URL: 'http://example.com' })).toBeUndefined()
    expect(resolveSiteUrl({ SITE_URL: 'not a url' })).toBeUndefined()
  })
})

describe('injectSiteMeta', () => {
  it('leaves the page unchanged without a site URL', () => {
    expect(injectSiteMeta(html, undefined, '/index.html')).toBe(html)
  })

  it('adds a canonical link and og:url for the home page', () => {
    const out = injectSiteMeta(html, 'https://example.com', '/index.html')
    expect(out).toContain('<link rel="canonical" href="https://example.com/" />')
    expect(out).toContain('<meta property="og:url" content="https://example.com/" />')
  })

  it('uses the folder address for a case-study page', () => {
    const out = injectSiteMeta(html, 'https://example.com', '/projects/medibridge/index.html')
    expect(out).toContain('href="https://example.com/projects/medibridge/"')
  })

  it('adds the preview image as an absolute address and asks for a large card', () => {
    const page = html.replace('</head>', '<meta name="twitter:card" content="summary" /></head>')
    const out = injectSiteMeta(page, 'https://example.com', '/projects/medibridge/index.html')
    expect(out).toContain('<meta property="og:image" content="https://example.com/og-image.jpg" />')
    expect(out).toContain('<meta name="twitter:card" content="summary_large_image" />')
  })

  it('does not duplicate an existing canonical link', () => {
    const has = html.replace('</head>', '<link rel="canonical" href="https://a.b/" /></head>')
    expect(injectSiteMeta(has, 'https://example.com', '/index.html')).toBe(has)
  })
})

describe('robots.txt and sitemap', () => {
  it('names a sitemap only when the site address is known', () => {
    expect(robotsTxt(undefined)).toBe('User-agent: *\nAllow: /\n')
    expect(robotsTxt('https://example.com')).toContain('Sitemap: https://example.com/sitemap.xml')
  })

  it('lists every page by its folder address', () => {
    const xml = sitemapXml('https://example.com', ['index.html', 'projects/medibridge/index.html'])
    expect(xml).toContain('<loc>https://example.com/</loc>')
    expect(xml).toContain('<loc>https://example.com/projects/medibridge/</loc>')
  })
})
