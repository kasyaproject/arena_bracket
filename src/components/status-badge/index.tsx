import type { TournamentStatus } from '@/types'
import { cn } from '@/utils/cn'
import type { StatusBadgeProps } from './types'

const STATUS_META: Record<TournamentStatus, { label: string; className: string }> = {
  draft: {
    label: 'Draft',
    className: 'border-slate-700 bg-slate-800/80 text-slate-300',
  },
  ongoing: {
    label: 'Berlangsung',
    className: 'border-amber-500/45 bg-amber-500/15 text-amber-300',
  },
  finished: {
    label: 'Selesai',
    className: 'border-emerald-500/45 bg-emerald-500/15 text-emerald-300',
  },
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const meta = STATUS_META[status]

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider',
        meta.className,
        className,
      )}
    >
      {status === 'ongoing' ? (
        <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-400" />
        </span>
      ) : status === 'finished' ? (
        <svg
          className="h-3 w-3 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polyline points="20 6 9 17 4 12" />
        </svg>
      ) : (
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" aria-hidden="true" />
      )}
      <span>{meta.label}</span>
    </span>
  )
}
