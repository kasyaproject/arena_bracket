import { cn } from '@/utils/cn'
import { useThemeToggle } from './hooks'
import type { ThemeToggleProps } from './types'

export function ThemeToggle({ direction = 'ltr' }: ThemeToggleProps) {
  const { isDark, handleToggle } = useThemeToggle(direction)

  return (
    <button
      type="button"
      onClick={handleToggle}
      role="switch"
      aria-checked={!isDark}
      aria-label={isDark ? 'Ganti ke Light Mode' : 'Ganti ke Dark Mode'}
      title={isDark ? 'Ganti ke Light Mode' : 'Ganti ke Dark Mode'}
      className={cn(
        'relative inline-flex h-8 w-14 shrink-0 items-center rounded-full border p-1 transition-colors',
        isDark
          ? 'border-slate-700 bg-slate-900 hover:border-slate-600'
          : 'border-slate-300 bg-slate-200 hover:border-slate-400',
      )}
    >
      <span
        className={cn(
          'flex h-6 w-6 items-center justify-center rounded-full shadow-sm transition-transform duration-300',
          isDark
            ? 'translate-x-0 bg-indigo-500 text-white'
            : 'translate-x-6 bg-amber-400 text-slate-950',
        )}
      >
        {isDark ? (
          <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z" />
          </svg>
        ) : (
          <svg
            className="h-3.5 w-3.5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
          </svg>
        )}
      </span>
    </button>
  )
}
