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
        'Nashville is home, but I also enjoy exploring different places, experiencing new cultures and seeing more of the world.',
      ),
    ).toBeInTheDocument()
  })

  it('lists home first, then the United States, then international destinations', () => {
    render(<Travel />)
    const headings = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)
    expect(headings).toEqual(['Home', 'United States', 'International'])
    const names = screen.getAllByRole('button', { pressed: undefined }).map((b) => b.textContent)
    expect(names.join('|')).toMatch(/Nashville.*New York City.*Ohio.*Atlanta.*Toronto.*Niagara Falls.*Japan.*Dominican Republic.*Zaxo, Kurdistan/)
  })

  it('keeps Nashville as home and out of the travel destinations', () => {
    render(<Travel />)
    const us = screen.getByRole('heading', { name: 'United States' }).parentElement!
    const international = screen.getByRole('heading', { name: 'International' }).parentElement!
    expect(within(us).queryByText('Nashville')).not.toBeInTheDocument()
    expect(within(international).queryByText('Nashville')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Nashville/ })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('Nashville is home.')).toBeInTheDocument()
  })

  it('selects a destination from the list with the keyboard and describes it', async () => {
    const user = userEvent.setup()
    render(<Travel />)
    const japan = screen.getByRole('button', { name: /Japan/ })
    japan.focus()
    await user.keyboard('{Enter}')
    expect(japan).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: /Nashville/ })).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByText(/the marker shows the approximate centre of the country, not a specific city/)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Zaxo, Kurdistan/ }))
    expect(screen.getByText('Zaxo, Kurdistan · Kurdistan Region, Iraq.')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Ohio/ }))
    expect(screen.getByText(/approximate centre of the state, not a specific city/)).toBeInTheDocument()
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
  })
})
