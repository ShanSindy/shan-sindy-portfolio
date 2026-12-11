import { ArrowRight, FileText, Menu, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { navItems } from '../../data/navigation'
import { profile } from '../../data/profile'
import { resume } from '../../data/resume'
import { useActiveSection } from '../../hooks/useActiveSection'
import type { Theme } from '../../hooks/useTheme'
import { GitHubIcon } from '../ui/GitHubIcon'
import { ThemeToggle } from './ThemeToggle'

interface HeaderProps {
  theme: Theme
  onToggleTheme: () => void
  /** Prefix for section links: empty on the homepage, "/" on other pages. */
  base?: string
}

/** Opens the resume PDF in a new tab (the browser viewer offers download). */
const resumeLinkProps = {
  href: resume.url,
  target: '_blank',
  rel: 'noopener noreferrer',
} as const

export function Header({ theme, onToggleTheme, base = '' }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const headerRef = useRef<HTMLElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)

  const sectionIds = useMemo(() => navItems.map((item) => item.id), [])
  const activeId = useActiveSection(sectionIds)

  // While the mobile menu is open: Escape closes it and returns focus to the
  // button; moving focus or pressing outside the header closes it, so focus
  // never sits on content hidden behind the menu; and widening the window
  // past the breakpoint closes it.
  useEffect(() => {
    if (!menuOpen) return

    const isOutside = (target: EventTarget | null) =>
      target instanceof Node && !headerRef.current?.contains(target)

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        menuButtonRef.current?.focus()
      }
    }
    const onFocusIn = (event: FocusEvent) => {
      if (isOutside(event.target)) setMenuOpen(false)
    }
    const onPointerDown = (event: PointerEvent) => {
      if (isOutside(event.target)) setMenuOpen(false)
    }
    const desktop = window.matchMedia('(min-width: 1024px)')
    const onBreakpoint = (event: MediaQueryListEvent) => {
      if (event.matches) setMenuOpen(false)
    }

    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('focusin', onFocusIn)
    document.addEventListener('pointerdown', onPointerDown)
    desktop.addEventListener('change', onBreakpoint)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('focusin', onFocusIn)
      document.removeEventListener('pointerdown', onPointerDown)
      desktop.removeEventListener('change', onBreakpoint)
    }
  }, [menuOpen])

  return (
    <header ref={headerRef} className="sticky top-0 z-40 border-b border-line bg-canvas/75 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <a
          href={`${base}#top`}
          className="flex items-center gap-2.5 font-display text-lg font-semibold tracking-tight text-ink"
        >
          <span
            aria-hidden="true"
            className="inline-flex size-8 items-center justify-center rounded-lg border border-accent/40 bg-accent/10 font-mono text-sm text-accent shadow-[0_0_18px_-4px_var(--glow)]"
          >
            SS
          </span>
          {/* The name comes from the content, so it starts with the visible
              text (WCAG 2.5.3, Label in Name); the "SS" mark is decorative. */}
          {profile.name}
          <span className="sr-only">, back to top</span>
        </a>

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {navItems.map((item) => {
              const active = item.id === activeId
              return (
                <li key={item.id}>
                  <a
                    href={`${base}#${item.id}`}
                    aria-current={active ? 'location' : undefined}
                    className={`relative rounded-lg px-3 py-2 text-sm transition-colors duration-200 hover:text-ink ${
                      active ? 'text-ink' : 'text-muted'
                    }`}
                  >
                    {item.label}
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-3 -bottom-[13px] h-0.5 rounded-full bg-accent shadow-[0_0_10px_var(--glow)] transition-opacity duration-300 ${
                        active ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                  </a>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={profile.github.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub profile (opens in a new tab)"
            className="glass glow-hover hidden size-10 items-center justify-center rounded-xl text-ink sm:inline-flex"
          >
            <GitHubIcon className="size-[18px]" />
          </a>
          <a
            {...resumeLinkProps}
            className="hidden items-center gap-2 rounded-xl border border-accent/50 bg-accent/10 px-4 py-2 text-sm font-medium text-accent transition duration-200 hover:bg-accent/20 hover:shadow-[0_0_24px_-6px_var(--glow)] sm:inline-flex"
          >
            <FileText aria-hidden="true" className="size-4" />
            Resume
            <span className="sr-only"> (PDF, opens in a new tab)</span>
          </a>
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
          <button
            ref={menuButtonRef}
            type="button"
            className="glass inline-flex size-10 items-center justify-center rounded-xl text-ink lg:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label="Menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? (
              <X aria-hidden="true" className="size-[18px]" />
            ) : (
              <Menu aria-hidden="true" className="size-[18px]" />
            )}
          </button>
        </div>
      </div>

      <nav
        id="mobile-menu"
        aria-label="Primary, mobile"
        hidden={!menuOpen}
        // Fits below the 4rem header bar (plus its 1px border) and scrolls
        // inside itself on short screens, so every link stays reachable.
        className="max-h-[calc(100dvh-4rem-1px)] overflow-y-auto overscroll-contain border-t border-line bg-canvas/95 backdrop-blur-xl lg:hidden"
      >
        <ul className="mx-auto max-w-7xl px-5 py-3 sm:px-8">
          {navItems.map((item) => (
            <li key={item.id}>
              <a
                href={`${base}#${item.id}`}
                aria-current={item.id === activeId ? 'location' : undefined}
                onClick={() => setMenuOpen(false)}
                className="flex items-center justify-between border-b border-line py-3.5 text-base text-ink"
              >
                {item.label}
                <ArrowRight aria-hidden="true" className="size-4 text-accent" />
              </a>
            </li>
          ))}
          <li className="flex gap-3 pt-4 pb-2 sm:hidden">
            <a
              {...resumeLinkProps}
              onClick={() => setMenuOpen(false)}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-accent/50 bg-accent/10 px-4 py-2.5 text-sm font-medium text-accent"
            >
              <FileText aria-hidden="true" className="size-4" />
              Resume
              <span className="sr-only"> (PDF, opens in a new tab)</span>
            </a>
            <a
              href={profile.github.url}
              target="_blank"
              rel="noopener noreferrer"
              className="glass inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-ink"
            >
              <GitHubIcon />
              GitHub
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </li>
        </ul>
      </nav>
    </header>
  )
}
