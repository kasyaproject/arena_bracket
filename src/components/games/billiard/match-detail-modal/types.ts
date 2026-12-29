import type { BilliardTournamentMetadata } from '@/lib/game-profiles'
import type { Match, Participant } from '@/types'

export interface BilliardMatchDetailModalProps {
  isOpen: boolean
  match: Match | null
  participantA: Participant | null
  participantB: Participant | null
  tournamentDefaults: Required<BilliardTournamentMetadata>
  onClose: () => void
}
