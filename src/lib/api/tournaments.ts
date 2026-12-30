import type {
  BestOfValue,
  Match,
  Participant,
  RoundBestOfConfig,
  ScoreFormat,
  Tournament,
  TournamentDetails,
  TournamentEditor,
  TournamentFormat,
  TournamentVisibility,
} from '@/types'
import { supabase } from '@/lib/supabase'
import {
  mapMatchGameRow,
  mapMatchRow,
  mapMatchToRow,
  mapParticipantRow,
  mapTournamentEditorRow,
  mapTournamentRow,
} from './mappers'
import type {
  MatchGameRow,
  MatchRow,
  ParticipantRow,
  TournamentEditorRow,
  TournamentRow,
} from './mappers'
import { generateBracket, isTournamentComplete } from '@/utils/bracket'
import { generateSlug } from '@/utils/slug'

export interface CreateTournamentInput {
  ownerId: string
  name: string
  game: string
  gameId: string | null
  maxParticipants: number
  scoreFormat: ScoreFormat
  bestOf: BestOfValue | null
  roundBestOf: RoundBestOfConfig
  hasThirdPlaceMatch: boolean
  visibility?: TournamentVisibility
  startDate?: string | null
  endDate?: string | null
  metadata?: Record<string, unknown>
}

export async function fetchPublicTournaments(): Promise<Tournament[]> {
  const { data, error } = await supabase
    .from('tournaments')
    .select('*')
    .eq('visibility', 'public')
    .order('created_at', { ascending: false })

  if (error) throw error
  return (data as TournamentRow[]).map(mapTournamentRow)
}

export async function fetchMyTournaments(ownerId: string): Promise<Tournament[]> {
  const { data, error } = await supabase
    .from('tournaments')
    .select('*')
    .eq('owner_id', ownerId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return (data as TournamentRow[]).map(mapTournamentRow)
}

export async function fetchEditableTournaments(userId: string): Promise<Tournament[]> {
  const { data: editorRows, error: editorError } = await supabase
    .from('tournament_editors')
    .select('tournament_id')
    .eq('user_id', userId)

  if (editorError) throw editorError

  const ids = (editorRows as Array<{ tournament_id: string }>).map((r) => r.tournament_id)
  if (ids.length === 0) return []

  const { data, error } = await supabase
    .from('tournaments')
    .select('*')
    .in('id', ids)
    .order('created_at', { ascending: false })

  if (error) throw error
  return (data as TournamentRow[]).map(mapTournamentRow)
}

export async function fetchTournamentEditors(tournamentId: string): Promise<TournamentEditor[]> {
  const { data, error } = await supabase
    .from('tournament_editors')
    .select('*')
    .eq('tournament_id', tournamentId)
    .order('created_at', { ascending: true })

  if (error) throw error
  return (data as TournamentEditorRow[]).map(mapTournamentEditorRow)
}

export async function checkIsTournamentEditor(
  tournamentId: string,
  userId: string,
): Promise<boolean> {
  const { data, error } = await supabase
    .from('tournament_editors')
    .select('user_id')
    .eq('tournament_id', tournamentId)
    .eq('user_id', userId)
    .maybeSingle()

  if (error) throw error
  return Boolean(data)
}

export async function joinTournamentAsEditor(token: string): Promise<string> {
  const { data, error } = await supabase.rpc('join_tournament_as_editor', {
    p_token: token,
  })
  if (error) throw error
  return data as string
}

export async function regenerateEditInviteToken(tournamentId: string): Promise<string> {
  const { data, error } = await supabase.rpc('regenerate_edit_invite_token', {
    p_tournament_id: tournamentId,
  })
  if (error) throw error
  return data as string
}

export async function removeTournamentEditor(
  tournamentId: string,
  userId: string,
): Promise<void> {
  const { error } = await supabase
    .from('tournament_editors')
    .delete()
    .eq('tournament_id', tournamentId)
    .eq('user_id', userId)
  if (error) throw error
}

export async function updateTournamentVisibility(
  id: string,
  visibility: TournamentVisibility,
): Promise<Tournament> {
  const { data, error } = await supabase
    .from('tournaments')
    .update({ visibility })
    .eq('id', id)
    .select('*')
    .single()

  if (error) throw error
  return mapTournamentRow(data as TournamentRow)
}

export async function fetchTournamentDetailsById(id: string): Promise<TournamentDetails> {
  const { data: tournamentRow, error: tournamentError } = await supabase
    .from('tournaments')
    .select('*')
    .eq('id', id)
    .single()

  if (tournamentError) throw tournamentError

  return fetchRelatedTournamentData(mapTournamentRow(tournamentRow as TournamentRow))
}

export async function fetchTournamentDetailsBySlug(slug: string): Promise<TournamentDetails> {
  const { data: tournamentRow, error: tournamentError } = await supabase
    .from('tournaments')
    .select('*')
    .eq('slug', slug)
    .single()

  if (tournamentError) throw tournamentError

  return fetchRelatedTournamentData(mapTournamentRow(tournamentRow as TournamentRow))
}

async function fetchRelatedTournamentData(tournament: Tournament): Promise<TournamentDetails> {
  const [participantsRes, matchesRes, matchGamesRes] = await Promise.all([
    supabase
      .from('participants')
      .select('*')
      .eq('tournament_id', tournament.id)
      .order('created_at', { ascending: true })
      .order('id', { ascending: true }),
    supabase
      .from('matches')
      .select('*')
      .eq('tournament_id', tournament.id)
      .order('round', { ascending: true })
      .order('position', { ascending: true }),
    supabase
      .from('match_games')
      .select('*')
      .eq('tournament_id', tournament.id)
      .order('game_number', { ascending: true }),
  ])

  if (participantsRes.error) throw participantsRes.error
  if (matchesRes.error) throw matchesRes.error
  if (matchGamesRes.error) throw matchGamesRes.error

  return {
    tournament,
    participants: (participantsRes.data as ParticipantRow[]).map(mapParticipantRow),
    matches: (matchesRes.data as MatchRow[]).map(mapMatchRow),
    matchGames: (matchGamesRes.data as MatchGameRow[]).map(mapMatchGameRow),
  }
}

export async function createTournament(input: CreateTournamentInput): Promise<Tournament> {
  const slug = generateSlug(input.name)
  const { data, error } = await supabase
    .from('tournaments')
    .insert({
      owner_id: input.ownerId,
      name: input.name.trim(),
      game: input.game.trim(),
      game_id: input.gameId,
      slug,
      status: 'draft',
      visibility: input.visibility ?? 'public',
      max_participants: input.maxParticipants,
      score_format: input.scoreFormat,
      best_of: input.scoreFormat === 'best-of' ? (input.bestOf ?? 3) : null,
      round_best_of: input.scoreFormat === 'best-of' ? input.roundBestOf : {},
      has_third_place_match: input.hasThirdPlaceMatch,
      start_date: input.startDate || null,
      end_date: input.endDate || null,
      metadata: input.metadata ?? {},
    })
    .select('*')
    .single()

  if (error) throw error
  return mapTournamentRow(data as TournamentRow)
}

export async function deleteTournament(id: string): Promise<void> {
  const { error } = await supabase.from('tournaments').delete().eq('id', id)
  if (error) throw error
}

export interface UpdateTournamentSettingsInput {
  id: string
  format: TournamentFormat
  scoreFormat: ScoreFormat
  bestOf: BestOfValue | null
  roundBestOf: RoundBestOfConfig
  hasThirdPlaceMatch: boolean
  visibility?: TournamentVisibility
  startDate?: string | null
  endDate?: string | null
  metadata?: Record<string, unknown>
}

export async function updateTournamentSettings(
  input: UpdateTournamentSettingsInput,
): Promise<Tournament> {
  const updatePayload: Record<string, unknown> = {
    format: input.format,
    score_format: input.scoreFormat,
    best_of: input.scoreFormat === 'best-of' ? (input.bestOf ?? 3) : null,
    round_best_of: input.scoreFormat === 'best-of' ? input.roundBestOf : {},
    has_third_place_match:
      input.format === 'single-elimination' ? input.hasThirdPlaceMatch : false,
  }
  if (input.visibility !== undefined) {
    updatePayload.visibility = input.visibility
  }
  if (input.startDate !== undefined) {
    updatePayload.start_date = input.startDate || null
  }
  if (input.endDate !== undefined) {
    updatePayload.end_date = input.endDate || null
  }
  if (input.metadata !== undefined) {
    updatePayload.metadata = input.metadata
  }

  const { data, error } = await supabase
    .from('tournaments')
    .update(updatePayload)
    .eq('id', input.id)
    .select('*')
    .single()

  if (error) throw error
  return mapTournamentRow(data as TournamentRow)
}

export async function addParticipants(
  tournamentId: string,
  names: string[],
  startingSeed: number,
): Promise<Participant[]> {
  const cleaned = names.map((name) => name.trim()).filter(Boolean)
  if (cleaned.length === 0) return []

  const rows = cleaned.map((name, index) => ({
    tournament_id: tournamentId,
    name,
    seed: startingSeed + index,
  }))

  const { data, error } = await supabase.from('participants').insert(rows).select('*')
  if (error) throw error
  return (data as ParticipantRow[]).map(mapParticipantRow)
}

export async function removeParticipant(participantId: string): Promise<void> {
  const { error } = await supabase.from('participants').delete().eq('id', participantId)
  if (error) throw error
}

export async function updateParticipantLogo(
  participantId: string,
  logoUrl: string | null,
): Promise<void> {
  const { error } = await supabase
    .from('participants')
    .update({ logo_url: logoUrl })
    .eq('id', participantId)
  if (error) throw error
}

export async function updateParticipantSeeds(participants: Participant[]): Promise<void> {
  const rows = participants.map((participant) => ({
    id: participant.id,
    tournament_id: participant.tournamentId,
    name: participant.name,
    seed: participant.seed,
  }))
  const { error } = await supabase.from('participants').upsert(rows)
  if (error) throw error
}

export interface DraftMatchOverride {
  scheduledAt?: string | null
  metadata?: Record<string, unknown>
}

export function getMatchSlotKey(
  match: Pick<Match, 'bracketSection' | 'isThirdPlace' | 'round' | 'position'>,
): string {
  return `${match.bracketSection}:${match.isThirdPlace ? '3p' : 'std'}:${match.round}:${match.position}`
}

export async function startTournamentBracket(
  tournament: Tournament,
  participants: Participant[],
  matchOverrides?: Record<string, DraftMatchOverride>,
): Promise<Match[]> {
  const generated = generateBracket({
    tournamentId: tournament.id,
    participants,
    format: tournament.format,
    hasThirdPlaceMatch: tournament.hasThirdPlaceMatch,
    defaultBestOf: tournament.scoreFormat === 'best-of' ? (tournament.bestOf ?? 3) : null,
    roundBestOf: tournament.scoreFormat === 'best-of' ? tournament.roundBestOf : undefined,
  })

  const matches = matchOverrides
    ? generated.map((match) => {
        const override = matchOverrides[getMatchSlotKey(match)]
        if (!override) return match
        return {
          ...match,
          scheduledAt:
            override.scheduledAt !== undefined ? override.scheduledAt : match.scheduledAt,
          metadata: override.metadata
            ? { ...match.metadata, ...override.metadata }
            : match.metadata,
        }
      })
    : generated

  // Insert matches with null next/loser links first to satisfy self-referencing FKs, then upsert links
  const baseRows = matches.map((match) => ({
    ...mapMatchToRow(match),
    next_match_id: null,
    loser_next_match_id: null,
  }))

  const { error: deleteError } = await supabase
    .from('matches')
    .delete()
    .eq('tournament_id', tournament.id)
  if (deleteError) throw deleteError

  const { error: insertError } = await supabase.from('matches').insert(baseRows)
  if (insertError) throw insertError

  const fullRows = matches.map(mapMatchToRow)
  const { error: linkError } = await supabase.from('matches').upsert(fullRows)
  if (linkError) throw linkError

  const nextStatus = isTournamentComplete(matches) ? 'finished' : 'ongoing'
  const { error: statusError } = await supabase
    .from('tournaments')
    .update({ status: nextStatus })
    .eq('id', tournament.id)
  if (statusError) throw statusError

  return matches
}

export async function resetTournamentBracket(tournamentId: string): Promise<void> {
  const { error: gamesError } = await supabase
    .from('match_games')
    .delete()
    .eq('tournament_id', tournamentId)
  if (gamesError) throw gamesError

  const { error: matchesError } = await supabase
    .from('matches')
    .delete()
    .eq('tournament_id', tournamentId)
  if (matchesError) throw matchesError

  const { error: statusError } = await supabase
    .from('tournaments')
    .update({ status: 'draft' })
    .eq('id', tournamentId)
  if (statusError) throw statusError
}

export interface SaveMatchResultInput {
  tournamentId: string
  updatedMatches: Match[]
  matchId: string
  games?: Array<{
    gameNumber: number
    scoreA: number | null
    scoreB: number | null
    winnerId: string | null
  }>
}

export async function saveMatchResult({
  tournamentId,
  updatedMatches,
  matchId,
  games,
}: SaveMatchResultInput): Promise<void> {
  const rows = updatedMatches.map(mapMatchToRow)
  const { error: matchesError } = await supabase.from('matches').upsert(rows)
  if (matchesError) throw matchesError

  if (games) {
    const { error: clearError } = await supabase
      .from('match_games')
      .delete()
      .eq('match_id', matchId)
    if (clearError) throw clearError

    const nonEmptyGames = games.filter((g) => g.scoreA !== null || g.scoreB !== null)
    if (nonEmptyGames.length > 0) {
      const gameRows = nonEmptyGames.map((game) => ({
        match_id: matchId,
        tournament_id: tournamentId,
        game_number: game.gameNumber,
        score_a: game.scoreA,
        score_b: game.scoreB,
        winner_id: game.winnerId,
      }))
      const { error: insertGamesError } = await supabase.from('match_games').insert(gameRows)
      if (insertGamesError) throw insertGamesError
    }
  }

  const nextStatus = isTournamentComplete(updatedMatches) ? 'finished' : 'ongoing'
  const { error: statusError } = await supabase
    .from('tournaments')
    .update({ status: nextStatus })
    .eq('id', tournamentId)
  if (statusError) throw statusError
}
