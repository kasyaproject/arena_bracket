import type { RefObject } from 'react'
import type { Match, MatchGame, Participant, Tournament, TournamentStandings } from '@/types'

export interface UseBracketPublicReturn {
  tournament: Tournament | null
  participants: Participant[]
  matches: Match[]
  matchGames: MatchGame[]
  standings: TournamentStandings
  isLoading: boolean
  errorMessage: string | null
  copiedLink: boolean
  selectedMatch: Match | null
  selectedParticipantA: Participant | null
  selectedParticipantB: Participant | null
  bracketRef: RefObject<HTMLDivElement | null>
  setSelectedMatch: (match: Match | null) => void
  handleCopyLink: () => Promise<void>
}
