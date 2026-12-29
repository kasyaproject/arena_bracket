import type {
  BestOfValue,
  RoundBestOfConfig,
  ScoreFormat,
  Tournament,
  TournamentFormat,
} from '@/types'

export interface DraftSettingsProps {
  tournament: Tournament
  isBusy: boolean
  onUpdateSettings: (input: {
    format: TournamentFormat
    scoreFormat: ScoreFormat
    bestOf: BestOfValue | null
    roundBestOf: RoundBestOfConfig
    hasThirdPlaceMatch: boolean
    metadata?: Record<string, unknown>
  }) => Promise<void>
}
