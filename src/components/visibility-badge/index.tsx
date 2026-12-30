import { Globe, Lock } from 'lucide-react'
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
        <Lock className="h-3 w-3 shrink-0" strokeWidth={2.3} aria-hidden="true" />
      ) : (
        <Globe className="h-3 w-3 shrink-0" strokeWidth={2.1} aria-hidden="true" />
      )}
      <span>{isPrivate ? 'Privat' : 'Publik'}</span>
    </span>
  )
}
