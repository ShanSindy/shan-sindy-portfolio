/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { injectSiteMeta, resolveSiteUrl, robotsTxt, sitemapXml } from './src/lib/siteMeta.js'

const pages = [
  'index.html',
  ...['pharmacortex', 'music-city-jersey', 'medibridge', 'dataflowfoundry'].map((s) => `projects/${s}/index.html`),
]

// Adds canonical, og:url, og:image and a sitemap when SITE_URL or Vercel's production URL is set.
const siteMeta = (): Plugin => ({
  name: 'site-meta',
  apply: 'build',
  transformIndexHtml: (html, ctx) => injectSiteMeta(html, resolveSiteUrl(process.env), ctx.path),
  generateBundle() {
    const siteUrl = resolveSiteUrl(process.env)
    this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robotsTxt(siteUrl) })
    if (siteUrl) this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemapXml(siteUrl, pages) })
  },
})

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), siteMeta()],
  // One HTML page per case study, so each has its own address and metadata.
  build: {
    rollupOptions: {
      input: pages,
    },
  },
  // Tests (Vitest), in two projects: the data and calculation modules run in
  // Node, and components and hooks run in a simulated DOM (jsdom).
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: 'lib',
          environment: 'node',
          include: ['src/{lib,data}/**/*.test.ts'],
          setupFiles: ['src/test/setup.ts'],
        },
      },
      {
        extends: true,
        test: {
          name: 'dom',
          environment: 'jsdom',
          include: ['src/{components,hooks}/**/*.test.{ts,tsx}'],
          setupFiles: ['src/test/setup.ts', 'src/test/setup-dom.ts'],
        },
      },
    ],
    coverage: {
      provider: 'v8',
      // Measured scope: the data and calculation modules only, not the UI.
      include: ['src/lib/**/*.ts'],
      exclude: ['src/**/*.test.{ts,tsx}'],
      reporter: ['text', 'html'],
      // The measured baseline is 100%. The floor leaves room for small
      // refactors but fails the coverage run if a large part goes untested.
      thresholds: { statements: 90, branches: 90, functions: 90, lines: 90 },
    },
  },
})
