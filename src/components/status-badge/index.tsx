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
    className: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
  },
  finished: {
    label: 'Selesai',
    className: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
  },
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const meta = STATUS_META[status]
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium',
        meta.className,
        className,
      )}
    >
      {meta.label}
    </span>
  )
}
