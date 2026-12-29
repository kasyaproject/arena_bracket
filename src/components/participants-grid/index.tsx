import { useMemo } from 'react'
import { ParticipantAvatar } from '@/components/participant-avatar'
import type { ParticipantsGridProps } from './types'

export function ParticipantsGrid({ participants }: ParticipantsGridProps) {
  const sortedParticipants = useMemo(
    () => [...participants].sort((a, b) => a.seed - b.seed),
    [participants],
  )

  if (sortedParticipants.length === 0) return null

  return (
    <div className="space-y-2.5">
      <div className="flex items-center gap-2">
        <span className="h-3.5 w-1 bg-indigo-500" aria-hidden="true" />
        <h2 className="font-display text-sm font-bold uppercase tracking-widest text-slate-200">
          Peserta ({sortedParticipants.length})
        </h2>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-2.5 lg:grid-cols-4">
        {sortedParticipants.map((participant) => (
          <div
            key={participant.id}
            className="flex min-h-12 items-center gap-2.5 rounded-md border border-slate-800 bg-slate-900 px-2.5 py-2.5 sm:min-h-14 sm:gap-3 sm:px-3.5 sm:py-3"
          >
            <ParticipantAvatar
              name={participant.name}
              logoUrl={participant.logoUrl}
              size="md"
            />
            <span className="truncate text-xs font-semibold text-white sm:text-sm">
              {participant.name}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
