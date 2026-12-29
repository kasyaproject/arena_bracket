export type TournamentStatus = 'draft' | 'ongoing' | 'finished'

export type TournamentVisibility = 'public' | 'private'

export type TournamentTier = 'S' | 'A' | 'B' | 'C'

export type TournamentFormat = 'single-elimination' | 'double-elimination'

export type BracketSection = 'upper' | 'lower' | 'grand-final' | 'third-place'

export type MatchSlot = 'A' | 'B'

export type ScoreFormat = 'score' | 'best-of'

export type BestOfValue = 1 | 3 | 5 | 7

export interface RoundBestOfConfig {
  semifinal?: BestOfValue | null
  final?: BestOfValue | null
  thirdPlace?: BestOfValue | null
}

export interface Game {
  id: string
  name: string
  category: string
  defaultScoreFormat: ScoreFormat
  iconUrl: string | null
}

export interface Tournament {
  id: string
  ownerId: string
  name: string
  game: string
  gameId: string | null
  slug: string
  status: TournamentStatus
  visibility: TournamentVisibility
  editInviteToken: string | null
  format: TournamentFormat
  maxParticipants: number
  scoreFormat: ScoreFormat
  bestOf: BestOfValue | null
  roundBestOf: RoundBestOfConfig
  hasThirdPlaceMatch: boolean
  startDate: string | null
  endDate: string | null
  metadata: Record<string, unknown>
  createdAt: string
}

export interface Participant {
  id: string
  tournamentId: string
  name: string
  seed: number
  logoUrl?: string | null
  createdAt?: string
}

export interface Match {
  id: string
  tournamentId: string
  round: number
  position: number
  isThirdPlace: boolean
  bracketSection: BracketSection
  bestOf: BestOfValue | null
  participantAId: string | null
  participantBId: string | null
  scoreA: number | null
  scoreB: number | null
  winnerId: string | null
  nextMatchId: string | null
  nextMatchSlot: MatchSlot | null
  loserNextMatchId: string | null
  loserNextMatchSlot: MatchSlot | null
  scheduledAt: string | null
  metadata: Record<string, unknown>
}

export interface MatchGame {
  id: string
  matchId: string
  gameNumber: number
  scoreA: number | null
  scoreB: number | null
  winnerId: string | null
}

export interface TournamentEditor {
  tournamentId: string
  userId: string
  userEmail: string | null
  createdAt: string
}

export interface TournamentDetails {
  tournament: Tournament
  participants: Participant[]
  matches: Match[]
  matchGames: MatchGame[]
}

export interface TournamentStandings {
  firstPlaceId: string | null
  secondPlaceId: string | null
  thirdPlaceId: string | null
}
