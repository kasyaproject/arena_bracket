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
        'theme-toggle-transition relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border p-0.5 transition-colors duration-500 active:scale-95',
        isDark
          ? 'border-[#2e2e38] bg-[#141418] hover:border-[#484856]'
          : 'border-[#d4d4d8] bg-[#e4e4e7] hover:border-[#a1a1aa]',
      )}
    >
      <span
        className={cn(
          'relative flex h-[18px] w-[18px] items-center justify-center rounded-full shadow-sm transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]',
          isDark
            ? 'translate-x-0 bg-indigo-500 text-white'
            : 'translate-x-5 bg-amber-400 text-[#0a0a0c]',
        )}
      >
        {/* Moon Icon */}
        <svg
          className={cn(
            'absolute h-2.5 w-2.5 transition-all duration-500',
            isDark ? 'rotate-0 scale-100 opacity-100' : '-rotate-180 scale-0 opacity-0',
          )}
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z" />
        </svg>

        {/* Sun Icon */}
        <svg
          className={cn(
            'absolute h-2.5 w-2.5 transition-all duration-500',
            isDark ? 'rotate-180 scale-0 opacity-0' : 'rotate-0 scale-100 opacity-100',
          )}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>
      </span>
    </button>
  )
}
