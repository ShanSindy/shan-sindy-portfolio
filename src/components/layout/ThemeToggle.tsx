import type { Theme } from '../../hooks/useTheme'
import { Icon } from '../ui/Icon'

interface ThemeToggleProps {
  theme: Theme
  onToggle: () => void
}

export function ThemeToggle({ theme, onToggle }: ThemeToggleProps) {
  const isDark = theme === 'dark'

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={isDark}
      aria-label="Dark theme"
      title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      className="inline-flex size-10 items-center justify-center rounded-full border border-line text-ink transition-colors duration-200 hover:border-ink"
    >
      <Icon name={isDark ? 'sun' : 'moon'} className="size-[18px]" />
    </button>
  )
}
