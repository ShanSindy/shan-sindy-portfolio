import { describe, expect, it } from 'vitest'
import dffHtml from '../../projects/dataflowfoundry/index.html?raw'
import mbHtml from '../../projects/medibridge/index.html?raw'
import mcjHtml from '../../projects/music-city-jersey/index.html?raw'
import pcHtml from '../../projects/pharmacortex/index.html?raw'
import homeHtml from '../../index.html?raw'
import config from '../../vercel.json?raw'

async function hashOf(html: string) {
  // Browsers hash the script with line endings normalised to LF.
  const script = /<script>([\s\S]*?)<\/script>/.exec(html.replace(/\r\n/g, '\n'))![1]
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(script))
  return btoa(String.fromCharCode(...new Uint8Array(digest)))
}

describe('content security policy', () => {
  it.each([homeHtml, pcHtml, mcjHtml, mbHtml, dffHtml])('allows each page’s inline theme script', async (html) => {
    expect(config).toContain(`'sha256-${await hashOf(html)}'`)
  })
})
