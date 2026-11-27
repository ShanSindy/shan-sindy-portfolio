import { act, render, renderHook, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ThemeToggle } from '../components/layout/ThemeToggle'
import indexHtml from '../../index.html?raw'
import { useTheme } from './useTheme'

/**
 * The first theme is applied by an inline script in index.html, before React
 * loads (so there is no flash); useTheme then reads it from the page. The
 * implementation does not follow the system colour-scheme preference: dark
 * is the default, and only an explicit choice is remembered.
 */
const themeScript = [...indexHtml.matchAll(/<script>([\s\S]*?)<\/script>/g)]
  .map((match) => match[1])
  .find((script) => script.includes("localStorage.getItem('theme')"))

function runThemeScript() {
  if (!themeScript) throw new Error('Theme script not found in index.html')
  new Function(themeScript)()
}

const root = document.documentElement

describe('theme', () => {
  it('starts dark by default, light when a light choice was saved, and dark when storage is unavailable', () => {
    runThemeScript()
    expect(root).toHaveClass('dark')

    root.className = ''
    localStorage.setItem('theme', 'light')
    runThemeScript()
    expect(root).not.toHaveClass('dark')

    root.className = ''
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    runThemeScript()
    expect(root).toHaveClass('dark')
  })

  it('reads the theme the page started with', () => {
    root.classList.add('dark')
    expect(renderHook(() => useTheme()).result.current.theme).toBe('dark')
    root.classList.remove('dark')
    expect(renderHook(() => useTheme()).result.current.theme).toBe('light')
  })

  it('switches the theme, updates the page and remembers the choice', async () => {
    root.classList.add('dark')
    function Harness() {
      const { theme, toggleTheme } = useTheme()
      return <ThemeToggle theme={theme} onToggle={toggleTheme} />
    }
    render(<Harness />)
    const toggle = screen.getByRole('button', { name: 'Light theme' })
    expect(toggle).toHaveAttribute('aria-pressed', 'false')

    await userEvent.click(toggle)
    expect(toggle).toHaveAttribute('aria-pressed', 'true')
    expect(root).not.toHaveClass('dark')
    expect(localStorage.getItem('theme')).toBe('light')

    await userEvent.click(toggle)
    expect(toggle).toHaveAttribute('aria-pressed', 'false')
    expect(root).toHaveClass('dark')
    expect(localStorage.getItem('theme')).toBe('dark')

    // The saved choice is what the next visit starts with.
    root.className = ''
    runThemeScript()
    expect(root).toHaveClass('dark')
  })

  it('still switches for this visit when storage is unavailable', () => {
    root.classList.add('dark')
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    const { result } = renderHook(() => useTheme())
    act(() => result.current.toggleTheme())
    expect(result.current.theme).toBe('light')
    expect(root).not.toHaveClass('dark')
  })
})
