import type {
  BestOfValue,
  Match,
  RoundBestOfConfig,
  ScoreFormat,
  Tournament,
  TournamentFormat,
} from '@/types'

export interface DraftPrizePoolProps {
  tournament: Tournament
  previewMatches: Match[]
  participantCount: number
  isBusy: boolean
  autoSave?: boolean
  onDraftChange?: (metadataPatch: Record<string, unknown> | null) => void
  onUpdateSettings: (input: {
    format: TournamentFormat
    scoreFormat: ScoreFormat
    bestOf: BestOfValue | null
    roundBestOf: RoundBestOfConfig
    hasThirdPlaceMatch: boolean
    startDate?: string | null
    endDate?: string | null
    metadata?: Record<string, unknown>
  }) => Promise<void>
}
