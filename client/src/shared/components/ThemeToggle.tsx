
import { Moon, Sun } from 'lucide-react'
import { useTheme } from '@/app/providers/theme'

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()

  const isDark = theme === 'dark'

  return (
    <button
      type="button"
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      aria-pressed={isDark}
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      className="topbar-action grid size-10 shrink-0 place-content-center rounded-md border border-glass-line bg-glass text-muted shadow-sm transition-colors duration-200 hover:bg-glass-hover hover:text-brand-ink"
    >
      {isDark ? (
        <Moon
          aria-hidden="true"
          className="size-4 text-brand-ink"
        />
      ) : (
        <Sun
          aria-hidden="true"
          className="size-4 text-brand-ink"
        />
      )}
    </button>
  )
}