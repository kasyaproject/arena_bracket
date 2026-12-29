import { cn } from '@/utils/cn'
import type { VisibilityBadgeProps } from './types'

export function VisibilityBadge({ visibility, className }: VisibilityBadgeProps) {
  const isPrivate = visibility === 'private'

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider',
        isPrivate
          ? 'border-violet-500/40 bg-violet-500/15 text-violet-300'
          : 'border-slate-700/90 bg-slate-800/70 text-slate-300',
        className,
      )}
    >
      {isPrivate ? (
        <svg
          className="h-3 w-3 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="5" y="11" width="14" height="10" rx="2" />
          <path d="M8 11V7a4 4 0 0 1 8 0v4" />
        </svg>
      ) : (
        <svg
          className="h-3 w-3 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 0 0 0 18M12 3a14 14 0 0 1 0 18" />
        </svg>
      )}
      <span>{isPrivate ? 'Privat' : 'Publik'}</span>
    </span>
  )
}
