// Canonical and og:url tags for the built pages. The address comes from the
// build environment, so no domain is invented: without one, pages are unchanged.

type Env = Record<string, string | undefined>

/** The public site address (https, no trailing slash), or undefined. */
export function resolveSiteUrl(env: Env): string | undefined {
  const raw = env.SITE_URL ?? (env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}` : '')
  try {
    const url = new URL(raw)
    return url.protocol === 'https:' ? url.origin : undefined
  } catch {
    return undefined
  }
}

/** Adds a canonical link and og:url to a page; `pagePath` is e.g. /projects/x/index.html. */
export function injectSiteMeta(html: string, siteUrl: string | undefined, pagePath: string): string {
  if (!siteUrl || html.includes('rel="canonical"')) return html
  const address = `${siteUrl}${pagePath.replace(/index\.html$/, '')}`
  const tags = `    <link rel="canonical" href="${address}" />\n    <meta property="og:url" content="${address}" />\n  `
  return html.replace('</head>', `${tags}</head>`)
}
