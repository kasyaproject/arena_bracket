import type { PointerEvent as ReactPointerEvent } from 'react'
import type { BilliardMatchMetadata } from '@/lib/game-profiles'
import type { Match, Participant } from '@/types'

export interface BilliardMatchCardProps {
  match: Match
  participantA: Participant | null
  participantB: Participant | null
  meta: Required<BilliardMatchMetadata>
  editable?: boolean
  onSelectMatch?: (match: Match) => void
  draggableParticipants?: boolean
  draggingParticipantId?: string | null
  dragOverParticipantId?: string | null
  onDragStartParticipant?: (participantId: string) => void
  onDragOverParticipant?: (participantId: string) => void
  onDragLeaveParticipant?: () => void
  onDropParticipant?: (targetParticipantId: string) => void
  onDragEndParticipant?: () => void
  onTouchStartParticipant?: (
    event: ReactPointerEvent<HTMLElement>,
    participantId: string,
    participantName: string,
  ) => void
}
