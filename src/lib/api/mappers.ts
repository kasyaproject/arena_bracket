import type {
  BestOfValue,
  BracketSection,
  Match,
  MatchGame,
  MatchSlot,
  Participant,
  RoundBestOfConfig,
  ScoreFormat,
  Tournament,
  TournamentEditor,
  TournamentFormat,
  TournamentStatus,
  TournamentVisibility,
} from '@/types'

export interface TournamentRow {
  id: string
  owner_id: string
  name: string
  game: string
  game_id: string | null
  slug: string
  status: TournamentStatus
  visibility?: TournamentVisibility | null
  edit_invite_token?: string | null
  format: TournamentFormat | null
  max_participants: number
  score_format: ScoreFormat
  best_of: BestOfValue | null
  round_best_of: RoundBestOfConfig | null
  has_third_place_match: boolean
  start_date?: string | null
  end_date?: string | null
  metadata: Record<string, unknown> | null
  created_at: string
}

export interface ParticipantRow {
  id: string
  tournament_id: string
  name: string
  seed: number
  logo_url?: string | null
  created_at?: string
}

export interface MatchRow {
  id: string
  tournament_id: string
  round: number
  position: number
  is_third_place: boolean
  bracket_section: BracketSection | null
  best_of: BestOfValue | null
  participant_a_id: string | null
  participant_b_id: string | null
  score_a: number | null
  score_b: number | null
  winner_id: string | null
  next_match_id: string | null
  next_match_slot: MatchSlot | null
  loser_next_match_id: string | null
  loser_next_match_slot: MatchSlot | null
  scheduled_at?: string | null
  metadata: Record<string, unknown> | null
}

export interface MatchGameRow {
  id: string
  match_id: string
  tournament_id: string
  game_number: number
  score_a: number | null
  score_b: number | null
  winner_id: string | null
}

export interface TournamentEditorRow {
  tournament_id: string
  user_id: string
  user_email: string | null
  created_at: string
}

export function mapTournamentRow(row: TournamentRow): Tournament {
  return {
    id: row.id,
    ownerId: row.owner_id,
    name: row.name,
    game: row.game,
    gameId: row.game_id ?? null,
    slug: row.slug,
    status: row.status,
    visibility: row.visibility ?? 'public',
    editInviteToken: row.edit_invite_token ?? null,
    format: row.format ?? 'single-elimination',
    maxParticipants: row.max_participants,
    scoreFormat: row.score_format,
    bestOf: row.best_of,
    roundBestOf: row.round_best_of ?? {},
    hasThirdPlaceMatch: row.has_third_place_match,
    startDate: row.start_date ?? null,
    endDate: row.end_date ?? null,
    metadata: row.metadata ?? {},
    createdAt: row.created_at,
  }
}

export function mapTournamentEditorRow(row: TournamentEditorRow): TournamentEditor {
  return {
    tournamentId: row.tournament_id,
    userId: row.user_id,
    userEmail: row.user_email ?? null,
    createdAt: row.created_at,
  }
}

export function mapParticipantRow(row: ParticipantRow): Participant {
  return {
    id: row.id,
    tournamentId: row.tournament_id,
    name: row.name,
    seed: row.seed,
    logoUrl: row.logo_url ?? null,
    createdAt: row.created_at,
  }
}

export function mapMatchRow(row: MatchRow): Match {
  return {
    id: row.id,
    tournamentId: row.tournament_id,
    round: row.round,
    position: row.position,
    isThirdPlace: row.is_third_place,
    bracketSection: row.bracket_section ?? (row.is_third_place ? 'third-place' : 'upper'),
    bestOf: row.best_of,
    participantAId: row.participant_a_id,
    participantBId: row.participant_b_id,
    scoreA: row.score_a,
    scoreB: row.score_b,
    winnerId: row.winner_id,
    nextMatchId: row.next_match_id,
    nextMatchSlot: row.next_match_slot ?? null,
    loserNextMatchId: row.loser_next_match_id,
    loserNextMatchSlot: row.loser_next_match_slot ?? null,
    scheduledAt: row.scheduled_at ?? null,
    metadata: row.metadata ?? {},
  }
}

export function mapMatchToRow(match: Match): MatchRow {
  return {
    id: match.id,
    tournament_id: match.tournamentId,
    round: match.round,
    position: match.position,
    is_third_place: match.isThirdPlace,
    bracket_section: match.bracketSection,
    best_of: match.bestOf,
    participant_a_id: match.participantAId,
    participant_b_id: match.participantBId,
    score_a: match.scoreA,
    score_b: match.scoreB,
    winner_id: match.winnerId,
    next_match_id: match.nextMatchId,
    next_match_slot: match.nextMatchSlot,
    loser_next_match_id: match.loserNextMatchId,
    loser_next_match_slot: match.loserNextMatchSlot,
    scheduled_at: match.scheduledAt ?? null,
    metadata: match.metadata ?? {},
  }
}

export function mapMatchGameRow(row: MatchGameRow): MatchGame {
  return {
    id: row.id,
    matchId: row.match_id,
    gameNumber: row.game_number,
    scoreA: row.score_a,
    scoreB: row.score_b,
    winnerId: row.winner_id,
  }
}
