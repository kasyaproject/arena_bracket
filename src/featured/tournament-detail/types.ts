import type { RefObject } from 'react'
import type { ScoreInputSubmitPayload } from '@/components/score-input/types'
import type {
  BestOfValue,
  Match,
  MatchGame,
  Participant,
  RoundBestOfConfig,
  ScoreFormat,
  Tournament,
  TournamentEditor,
  TournamentFormat,
  TournamentStandings,
  TournamentVisibility,
} from '@/types'

export interface UseTournamentDetailReturn {
  tournament: Tournament | null
  participants: Participant[]
  matches: Match[]
  previewMatches: Match[]
  matchGames: MatchGame[]
  standings: TournamentStandings
  editors: TournamentEditor[]
  isOwner: boolean
  isEditor: boolean
  canEdit: boolean
  isLoading: boolean
  isBusy: boolean
  errorMessage: string | null
  actionError: string | null
  copiedShareLink: boolean
  copiedEditLink: boolean
  isShareAccessOpen: boolean
  isResetConfirmOpen: boolean
  isPrizeModalOpen: boolean
  selectedMatch: Match | null
  selectedParticipantA: Participant | null
  selectedParticipantB: Participant | null
  selectedMatchGames: MatchGame[]
  editingLogoParticipant: Participant | null
  bracketRef: RefObject<HTMLDivElement | null>
  setSelectedMatch: (match: Match | null) => void
  setEditingLogoParticipant: (participant: Participant | null) => void
  setIsShareAccessOpen: (open: boolean) => void
  setIsResetConfirmOpen: (open: boolean) => void
  setIsPrizeModalOpen: (open: boolean) => void
  handleDraftPrizeChange: (metadataPatch: Record<string, unknown> | null) => void
  handleSilentUpdateSettings: (input: {
    format: TournamentFormat
    scoreFormat: ScoreFormat
    bestOf: BestOfValue | null
    roundBestOf: RoundBestOfConfig
    hasThirdPlaceMatch: boolean
    startDate?: string | null
    endDate?: string | null
    metadata?: Record<string, unknown>
  }) => Promise<void>
  handleUpdateSettings: (input: {
    format: TournamentFormat
    scoreFormat: ScoreFormat
    bestOf: BestOfValue | null
    roundBestOf: RoundBestOfConfig
    hasThirdPlaceMatch: boolean
    startDate?: string | null
    endDate?: string | null
    metadata?: Record<string, unknown>
  }) => Promise<void>
  handleAddParticipants: (names: string[]) => Promise<void>
  handleRemoveParticipant: (participantId: string) => Promise<void>
  handleUpdateParticipantLogo: (participantId: string, logoUrl: string | null) => Promise<void>
  handleShuffleParticipants: () => void
  handleSwapParticipants: (sourceId: string, targetId: string) => void
  handleStartTournament: () => Promise<void>
  handleResetBracket: () => Promise<void>
  handleSaveScore: (payload: ScoreInputSubmitPayload) => Promise<void>
  handleSavePreviewMatch: (payload: ScoreInputSubmitPayload) => Promise<void>
  handleCopyShareLink: () => Promise<void>
  handleUpdateVisibility: (visibility: TournamentVisibility) => Promise<void>
  handleCopyEditLink: () => Promise<void>
  handleRegenerateEditLink: () => Promise<void>
  handleRemoveEditor: (userId: string) => Promise<void>
}
