import type { RefObject } from 'react'
import type { Match, MatchGame, Participant, Tournament } from '@/types'

export interface BracketViewProps {
  tournament: Tournament
  participants: Participant[]
  matches: Match[]
  matchGames: MatchGame[]
  editable?: boolean
  onSelectMatch?: (match: Match) => void
  onSwapParticipants?: (sourceParticipantId: string, targetParticipantId: string) => void
  bracketRef?: RefObject<HTMLDivElement | null>
}
