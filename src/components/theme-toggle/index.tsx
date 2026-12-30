import { Moon, Sun } from 'lucide-react'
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
        <Moon
          className={cn(
            'absolute h-2.5 w-2.5 fill-current transition-all duration-500',
            isDark ? 'rotate-0 scale-100 opacity-100' : '-rotate-180 scale-0 opacity-0',
          )}
          aria-hidden="true"
        />

        <Sun
          className={cn(
            'absolute h-2.5 w-2.5 transition-all duration-500',
            isDark ? 'rotate-180 scale-0 opacity-0' : 'rotate-0 scale-100 opacity-100',
          )}
          strokeWidth={2.4}
          aria-hidden="true"
        />
      </span>
    </button>
  )
}
