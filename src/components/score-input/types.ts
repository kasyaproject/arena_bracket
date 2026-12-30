import type { BestOfValue, Match, MatchGame, Participant, ScoreFormat } from '@/types'

export interface ScoreInputSubmitPayload {
  scoreA: number | null
  scoreB: number | null
  winnerId: string | null
  bestOf?: BestOfValue | null
  scheduledAt?: string | null
  metadata?: Record<string, unknown>
  games?: Array<{
    gameNumber: number
    scoreA: number | null
    scoreB: number | null
    winnerId: string | null
  }>
}

export interface ScoreInputProps {
  isOpen: boolean
  match: Match | null
  participantA: Participant | null
  participantB: Participant | null
  existingGames: MatchGame[]
  gameName?: string
  tournamentMetadata?: Record<string, unknown>
  scoreFormat: ScoreFormat
  bestOf: BestOfValue | null
  scheduleOnly?: boolean
  isSaving: boolean
  onClose: () => void
  onSubmit: (payload: ScoreInputSubmitPayload) => Promise<void>
}

export interface GameWinnerDraft {
  gameNumber: number
  winnerId: string | null
}
