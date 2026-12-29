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
      <h2 className="text-base font-semibold text-white">
        Peserta ({sortedParticipants.length})
      </h2>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {sortedParticipants.map((participant) => (
          <div
            key={participant.id}
            className="flex min-h-14 items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-3.5"
          >
            <ParticipantAvatar
              name={participant.name}
              logoUrl={participant.logoUrl}
              size="md"
            />
            <span className="truncate text-sm font-medium text-white">{participant.name}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
