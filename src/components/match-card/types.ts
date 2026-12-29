import type { PointerEvent as ReactPointerEvent } from 'react'
import type { BestOfValue, Match, MatchGame, Participant, ScoreFormat } from '@/types'

export interface MatchCardProps {
  match: Match
  participantA: Participant | null
  participantB: Participant | null
  games: MatchGame[]
  scoreFormat: ScoreFormat
  gameName?: string
  tournamentMetadata?: Record<string, unknown>
  defaultBestOf?: BestOfValue | null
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
