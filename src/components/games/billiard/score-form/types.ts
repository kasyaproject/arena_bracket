import type { ScoreInputSubmitPayload } from '@/components/score-input/types'
import type { BilliardTournamentMetadata } from '@/lib/game-profiles'
import type { Match, Participant } from '@/types'

export interface BilliardScoreFormProps {
  match: Match
  participantA: Participant
  participantB: Participant
  tournamentDefaults: Required<BilliardTournamentMetadata>
  isSaving: boolean
  onClose: () => void
  onSubmit: (payload: ScoreInputSubmitPayload) => Promise<void>
}
