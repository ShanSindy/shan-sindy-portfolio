import { Moon, Sun } from 'lucide-react'
import type { Theme } from '../../hooks/useTheme'

interface ThemeToggleProps {
  theme: Theme
  onToggle: () => void
}

export function ThemeToggle({ theme, onToggle }: ThemeToggleProps) {
  const isDark = theme === 'dark'
  const Icon = isDark ? Sun : Moon

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={!isDark}
      aria-label="Light theme"
      title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      className="glass glow-hover inline-flex size-10 items-center justify-center rounded-xl text-ink"
    >
      <Icon aria-hidden="true" className="size-[18px]" />
    </button>
  )
}
