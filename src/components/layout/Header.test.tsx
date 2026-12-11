import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { navItems } from '../../data/navigation'
import { installIntersectionObserver, installMatchMedia, type FakeMediaQuery, type FakeObserver } from '../../test/dom'
import { Header } from './Header'

let observers: FakeObserver[]
let desktop: FakeMediaQuery

function renderHeader() {
  const user = userEvent.setup()
  render(
    <>
      <Header theme="dark" onToggleTheme={() => {}} />
      <main>
        <button type="button">Outside</button>
      </main>
    </>,
  )
  const menuButton = screen.getByRole('button', { name: 'Menu' })
  // The mobile menu is hidden while closed, so it is found by id.
  const mobileMenu = document.getElementById('mobile-menu')!
  return { user, menuButton, mobileMenu }
}

beforeEach(() => {
  // The sections the navigation points to.
  for (const item of navItems) {
    const section = document.createElement('section')
    section.id = item.id
    document.body.append(section)
  }
  observers = installIntersectionObserver()
  desktop = installMatchMedia(false)
  vi.stubGlobal('requestAnimationFrame', () => 1)
  vi.stubGlobal('cancelAnimationFrame', () => {})
})

describe('Header mobile menu', () => {
  it('opens and closes from the menu button, reflecting the state in aria-expanded', async () => {
    const { user, menuButton, mobileMenu } = renderHeader()
    expect(menuButton).toHaveAttribute('aria-expanded', 'false')
    expect(menuButton).toHaveAttribute('aria-controls', 'mobile-menu')
    expect(mobileMenu).not.toBeVisible()

    await user.click(menuButton)
    expect(menuButton).toHaveAttribute('aria-expanded', 'true')
    expect(mobileMenu).toBeVisible()

    await user.click(menuButton)
    expect(menuButton).toHaveAttribute('aria-expanded', 'false')
    expect(mobileMenu).not.toBeVisible()
  })

  it('closes on Escape and returns focus to the menu button', async () => {
    const { user, menuButton, mobileMenu } = renderHeader()
    await user.click(menuButton)
    act(() => within(mobileMenu).getByRole('link', { name: 'Skills' }).focus())

    await user.keyboard('{Escape}')
    expect(mobileMenu).not.toBeVisible()
    expect(menuButton).toHaveFocus()
  })

  it('closes when focus or a press moves outside the header, but not inside it', async () => {
    const { user, menuButton, mobileMenu } = renderHeader()
    const outside = screen.getByRole('button', { name: 'Outside' })

    await user.click(menuButton)
    fireEvent.pointerDown(within(mobileMenu).getByRole('link', { name: 'Projects' }))
    act(() => within(mobileMenu).getByRole('link', { name: 'Projects' }).focus())
    expect(mobileMenu).toBeVisible()

    fireEvent.pointerDown(outside)
    expect(mobileMenu).not.toBeVisible()

    await user.click(menuButton)
    act(() => outside.focus())
    expect(mobileMenu).not.toBeVisible()
  })

  it('closes after a navigation link is chosen, and when the window widens to desktop', async () => {
    const { user, menuButton, mobileMenu } = renderHeader()
    await user.click(menuButton)
    await user.click(within(mobileMenu).getByRole('link', { name: 'Contact' }))
    expect(mobileMenu).not.toBeVisible()
    expect(window.location.hash).toBe('#contact')

    await user.click(menuButton)
    expect(desktop.listenerCount()).toBe(1)
    desktop.setMatches(true)
    expect(mobileMenu).not.toBeVisible()
    // Listeners are removed once the menu is closed.
    expect(desktop.listenerCount()).toBe(0)
  })
})

describe('Header navigation', () => {
  it('marks the current section with aria-current in both the desktop and mobile navigation', () => {
    renderHeader()
    const primary = screen.getByRole('navigation', { name: 'Primary' })
    const current = () =>
      [...document.querySelectorAll('header a[aria-current="location"]')].map((link) => link.getAttribute('href'))
    expect(current()).toEqual([])

    observers[0].report([[document.getElementById('skills')!, true]])
    expect(current()).toEqual(['#skills', '#skills'])
    expect(within(primary).getByRole('link', { name: 'Skills' })).toHaveAttribute('aria-current', 'location')
    expect(within(primary).getByRole('link', { name: 'Projects' })).not.toHaveAttribute('aria-current')

    observers[0].report([
      [document.getElementById('skills')!, false],
      [document.getElementById('experience')!, true],
    ])
    expect(current()).toEqual(['#experience', '#experience'])
  })
})

describe('Header About link', () => {
  it.each([
    ['the homepage', undefined, '#top'],
    ['a case study page', '/', '/#top'],
  ])('is the first navigation link and goes to the top of the homepage from %s', (_page, base, href) => {
    render(<Header theme="dark" onToggleTheme={() => {}} base={base} />)
    const links = within(screen.getByRole('navigation', { name: 'Primary' })).getAllByRole('link')
    expect(links[0]).toHaveTextContent('About')
    expect(links[0]).toHaveAttribute('href', href)
    // The mobile menu offers the same link.
    const mobile = within(document.getElementById('mobile-menu')!).getAllByRole('link', { hidden: true })
    expect(mobile[0]).toHaveTextContent('About')
    expect(mobile[0]).toHaveAttribute('href', href)
  })
})
