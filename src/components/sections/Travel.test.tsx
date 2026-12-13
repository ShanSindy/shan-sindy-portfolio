import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { places } from '../../data/travel'
import { installIntersectionObserver } from '../../test/dom'

const webgl = vi.hoisted(() => ({ available: false }))
vi.mock('../travel/webgl', () => ({ hasWebGL: () => webgl.available }))

import { Travel } from './Travel'

beforeEach(() => {
  webgl.available = false
  installIntersectionObserver()
})

describe('Beyond the keyboard', () => {
  it('has the heading and the introduction, ahead of everything else in the section', () => {
    render(<Travel />)
    expect(screen.getByRole('heading', { level: 2, name: 'Beyond the keyboard.' })).toBeInTheDocument()
    expect(
      screen.getByText(
        'Nashville is home, I’m proud of my Kurdish roots, and I enjoy exploring the world.',
      ),
    ).toBeInTheDocument()
  })

  it('lists home, then family roots, then places explored split into the United States and international', () => {
    render(<Travel />)
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual(['Home', 'Family Roots', 'Places I’ve Explored'])
    expect(screen.getAllByRole('heading', { level: 4 }).map((h) => h.textContent)).toEqual(['United States', 'International'])
    const names = screen.getAllByRole('button', { pressed: undefined }).map((b) => b.textContent)
    expect(names.join('|')).toMatch(/Nashville.*Zaxo, Kurdistan.*New York City.*Newark.*Atlanta.*Sugar Mountain.*Gatlinburg.*Toronto.*Niagara Falls.*Osaka.*Kyoto.*Nara.*Tokyo.*Dominican Republic/)
  })

  it('lists Zaxo, Kurdistan under Family Roots, not among the places explored', () => {
    render(<Travel />)
    const explored = screen.getByRole('heading', { name: 'Places I’ve Explored' }).parentElement!
    const roots = screen.getByRole('heading', { name: 'Family Roots' }).parentElement!
    expect(within(roots).getByRole('button', { name: /Zaxo, Kurdistan/ })).toBeInTheDocument()
    expect(within(explored).queryByText('Zaxo, Kurdistan')).not.toBeInTheDocument()
  })

  it('has Newark and the four Japanese cities as separate choices, and neither Ohio nor Japan', () => {
    render(<Travel />)
    for (const name of ['Newark', 'Osaka', 'Kyoto', 'Nara', 'Tokyo']) {
      expect(screen.getByRole('button', { name: new RegExp(`^${name}`) })).toBeInTheDocument()
    }
    expect(screen.queryByRole('button', { name: /^Ohio/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Japan/ })).not.toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Beyond the keyboard.' })).not.toHaveTextContent(/heritage|ohio/i)
  })

  it('explains the three kinds of marker in a key that does not rely on colour', () => {
    render(<Travel />)
    const key = screen.getByRole('list', { name: 'Marker key' })
    expect(within(key).getAllByRole('listitem').map((li) => li.textContent)).toEqual(['Home', 'Family Roots', 'Places I’ve Explored'])
  })

  it('keeps Nashville as home and out of the travel destinations', () => {
    render(<Travel />)
    const explored = screen.getByRole('heading', { name: 'Places I’ve Explored' }).parentElement!
    expect(within(explored).queryByText('Nashville')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Nashville/ })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('Nashville is home.')).toBeInTheDocument()
  })

  it('selects a destination from the list with the keyboard and describes it', async () => {
    const user = userEvent.setup()
    render(<Travel />)
    const dr = screen.getByRole('button', { name: /Dominican Republic/ })
    dr.focus()
    await user.keyboard('{Enter}')
    expect(dr).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: /Nashville/ })).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByText(/the marker shows the approximate centre of the country, not a specific city/)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Zaxo, Kurdistan/ }))
    const caption = screen.getByText('Where my family comes from.')
    expect(caption).toHaveTextContent(/^Zaxo, KurdistanWhere my family comes from\.$/)
    await user.click(screen.getByRole('button', { name: /Kyoto/ }))
    expect(screen.getByText('Kyoto · Japan.')).toBeInTheDocument()
  })

  it('without WebGL explains that the globe is unavailable and keeps the list usable', async () => {
    webgl.available = false
    const user = userEvent.setup()
    render(<Travel />)
    expect(screen.getByTestId('globe-fallback')).toHaveTextContent(/needs WebGL/)
    expect(screen.queryByText(/Drag the globe/)).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Atlanta/ }))
    expect(screen.getByRole('button', { name: /Atlanta/ })).toHaveAttribute('aria-pressed', 'true')
  })

  it('with WebGL waits to load the globe until the section is near the viewport', () => {
    webgl.available = true
    render(<Travel />)
    expect(screen.getByTestId('globe-fallback')).toHaveTextContent('Loading the globe…')
    expect(screen.queryByTestId('globe-canvas')).not.toBeInTheDocument()
  })

  it('shows no counts or statistics, and no destinations beyond the list', () => {
    render(<Travel />)
    const section = screen.getByRole('region', { name: 'Beyond the keyboard.' })
    expect(section).not.toHaveTextContent(/\b\d+\s+(countries|places|destinations|cities)\b/i)
    expect(screen.getAllByRole('button', { hidden: true })).toHaveLength(places.length)
    expect(section).not.toHaveTextContent(/born|citizen|relig|politic|parents|mother|father/i)
  })
})
