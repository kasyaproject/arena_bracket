import { useMemo, useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useParams } from 'react-router'
import type { ScoreInputSubmitPayload } from '@/components/score-input/types'
import { useTournamentRealtime } from '@/hooks/use-tournament-realtime'
import {
  addParticipants,
  fetchTournamentDetailsById,
  removeParticipant,
  resetTournamentBracket,
  saveMatchResult,
  startTournamentBracket,
  updateParticipantLogo,
  updateParticipantSeeds,
  updateTournamentSettings,
} from '@/lib/api/tournaments'
import type {
  BestOfValue,
  Match,
  MatchGame,
  Participant,
  RoundBestOfConfig,
  ScoreFormat,
  TournamentDetails,
  TournamentFormat,
} from '@/types'
import {
  advanceMatch,
  generateBracket,
  getMatchGamesForMatch,
  getStandings,
  shuffleParticipants,
} from '@/utils/bracket'
import type { UseTournamentDetailReturn } from './types'

const EMPTY_PARTICIPANTS: Participant[] = []
const EMPTY_MATCHES: Match[] = []
const EMPTY_MATCH_GAMES: MatchGame[] = []

export function useTournamentDetail(): UseTournamentDetailReturn {
  const { id } = useParams<{ id: string }>()
  const queryClient = useQueryClient()
  const bracketRef = useRef<HTMLDivElement | null>(null)

  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null)
  const [editingLogoParticipant, setEditingLogoParticipant] = useState<Participant | null>(null)
  const [copiedShareLink, setCopiedShareLink] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)
  const [draftSeeds, setDraftSeeds] = useState<Record<string, number>>({})

  const queryKey = useMemo(() => ['tournament', 'detail', id] as const, [id])

  const query = useQuery({
    queryKey,
    queryFn: () => fetchTournamentDetailsById(id!),
    enabled: Boolean(id),
  })

  useTournamentRealtime(query.data?.tournament.id, [queryKey])

  const invalidateDetail = async () => {
    await queryClient.invalidateQueries({ queryKey })
  }

  const updateSettingsMutation = useMutation({
    mutationFn: (input: {
      format: TournamentFormat
      scoreFormat: ScoreFormat
      bestOf: BestOfValue | null
      roundBestOf: RoundBestOfConfig
      hasThirdPlaceMatch: boolean
      metadata?: Record<string, unknown>
    }) =>
      updateTournamentSettings({
        id: id!,
        ...input,
      }),
    onSuccess: invalidateDetail,
  })

  const addParticipantsMutation = useMutation({
    mutationFn: (names: string[]) => {
      const currentParticipants = query.data?.participants ?? []
      const nextSeed =
        currentParticipants.reduce((max, p) => Math.max(max, p.seed), 0) + 1
      return addParticipants(id!, names, nextSeed)
    },
    onSuccess: invalidateDetail,
  })

  const removeParticipantMutation = useMutation({
    mutationFn: async (participantId: string) => {
      const previous = queryClient.getQueryData<TournamentDetails>(queryKey)
      const remaining = (previous?.participants ?? [])
        .filter((p) => p.id !== participantId)
        .map((p, index) => ({ ...p, seed: index + 1 }))

      queryClient.setQueryData<TournamentDetails>(queryKey, (current) =>
        current ? { ...current, participants: remaining } : current,
      )

      try {
        await removeParticipant(participantId)
        if (remaining.length > 0) {
          await updateParticipantSeeds(remaining)
        }
      } catch (error) {
        if (previous) {
          queryClient.setQueryData(queryKey, previous)
        }
        throw error
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey })
    },
  })

  const updateLogoMutation = useMutation({
    mutationFn: async ({
      participantId,
      logoUrl,
    }: {
      participantId: string
      logoUrl: string | null
    }) => {
      const previous = queryClient.getQueryData<TournamentDetails>(queryKey)
      queryClient.setQueryData<TournamentDetails>(queryKey, (current) =>
        current
          ? {
              ...current,
              participants: current.participants.map((p) =>
                p.id === participantId ? { ...p, logoUrl } : p,
              ),
            }
          : current,
      )
      try {
        await updateParticipantLogo(participantId, logoUrl)
      } catch (error) {
        if (previous) {
          queryClient.setQueryData(queryKey, previous)
        }
        throw error
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey })
    },
  })

  const startMutation = useMutation({
    mutationFn: async (seededParticipants: Participant[]) => {
      if (!query.data) return
      if (Object.keys(draftSeeds).length > 0) {
        await updateParticipantSeeds(seededParticipants)
      }
      await startTournamentBracket(query.data.tournament, seededParticipants)
    },
    onSuccess: async () => {
      setDraftSeeds({})
      await invalidateDetail()
    },
  })

  const resetMutation = useMutation({
    mutationFn: () => resetTournamentBracket(id!),
    onSuccess: invalidateDetail,
  })

  const saveScoreMutation = useMutation({
    mutationFn: async (payload: ScoreInputSubmitPayload) => {
      if (!query.data || !selectedMatch) return
      const updatedMatches = advanceMatch(query.data.matches, selectedMatch.id, {
        scoreA: payload.scoreA,
        scoreB: payload.scoreB,
        winnerId: payload.winnerId,
        bestOf: payload.bestOf,
        metadata: payload.metadata,
      })
      await saveMatchResult({
        tournamentId: query.data.tournament.id,
        updatedMatches,
        matchId: selectedMatch.id,
        games: payload.games,
      })
    },
    onSuccess: async () => {
      setSelectedMatch(null)
      await invalidateDetail()
    },
  })

  const rawParticipants = query.data?.participants ?? EMPTY_PARTICIPANTS
  const participants = useMemo(
    () =>
      rawParticipants.map((p) => ({
        ...p,
        seed: draftSeeds[p.id] ?? p.seed,
      })),
    [rawParticipants, draftSeeds],
  )
  const matches = query.data?.matches ?? EMPTY_MATCHES
  const matchGames = query.data?.matchGames ?? EMPTY_MATCH_GAMES
  const tournament = query.data?.tournament ?? null

  const participantMap = useMemo(
    () => new Map(participants.map((p) => [p.id, p])),
    [participants],
  )

  const standings = useMemo(() => getStandings(matches), [matches])

  const previewMatches = useMemo(() => {
    if (!tournament || tournament.status !== 'draft' || participants.length < 2) {
      return EMPTY_MATCHES
    }
    let seq = 0
    return generateBracket({
      tournamentId: tournament.id,
      participants,
      format: tournament.format,
      hasThirdPlaceMatch: tournament.hasThirdPlaceMatch,
      defaultBestOf: tournament.scoreFormat === 'best-of' ? (tournament.bestOf ?? 3) : null,
      roundBestOf: tournament.scoreFormat === 'best-of' ? tournament.roundBestOf : undefined,
      createId: () => {
        seq += 1
        return `preview-${seq}`
      },
    })
  }, [tournament, participants])

  const selectedParticipantA = selectedMatch?.participantAId
    ? (participantMap.get(selectedMatch.participantAId) ?? null)
    : null
  const selectedParticipantB = selectedMatch?.participantBId
    ? (participantMap.get(selectedMatch.participantBId) ?? null)
    : null
  const selectedMatchGames = selectedMatch
    ? getMatchGamesForMatch(matchGames, selectedMatch.id)
    : []

  async function runAction(fn: () => Promise<unknown>) {
    setActionError(null)
    try {
      await fn()
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Terjadi kesalahan.')
    }
  }

  async function handleUpdateSettings(input: {
    format: TournamentFormat
    scoreFormat: ScoreFormat
    bestOf: BestOfValue | null
    roundBestOf: RoundBestOfConfig
    hasThirdPlaceMatch: boolean
    metadata?: Record<string, unknown>
  }) {
    await runAction(() => updateSettingsMutation.mutateAsync(input))
  }

  async function handleAddParticipants(names: string[]) {
    await runAction(() => addParticipantsMutation.mutateAsync(names))
  }

  async function handleRemoveParticipant(participantId: string) {
    await runAction(() => removeParticipantMutation.mutateAsync(participantId))
  }

  async function handleUpdateParticipantLogo(participantId: string, logoUrl: string | null) {
    await runAction(() => updateLogoMutation.mutateAsync({ participantId, logoUrl }))
  }

  function handleShuffleParticipants() {
    if (participants.length < 2) return
    const shuffled = shuffleParticipants(participants)
    const nextSeeds: Record<string, number> = {}
    for (const p of shuffled) {
      nextSeeds[p.id] = p.seed
    }
    setDraftSeeds(nextSeeds)
  }

  function handleSwapParticipants(sourceId: string, targetId: string) {
    const source = participants.find((p) => p.id === sourceId)
    const target = participants.find((p) => p.id === targetId)
    if (!source || !target) return

    setDraftSeeds((prev) => ({
      ...prev,
      [sourceId]: target.seed,
      [targetId]: source.seed,
    }))
  }

  async function handleStartTournament() {
    await runAction(() => startMutation.mutateAsync(participants))
  }

  async function handleResetBracket() {
    const confirmed = window.confirm(
      'Reset bracket kembali ke Draft? Semua skor pertandingan akan dihapus.',
    )
    if (!confirmed) return
    await runAction(() => resetMutation.mutateAsync())
  }

  async function handleSaveScore(payload: ScoreInputSubmitPayload) {
    await runAction(() => saveScoreMutation.mutateAsync(payload))
  }

  async function handleCopyShareLink() {
    if (!tournament) return
    const url = `${window.location.origin}/b/${tournament.slug}`
    await navigator.clipboard.writeText(url)
    setCopiedShareLink(true)
    window.setTimeout(() => setCopiedShareLink(false), 2000)
  }

  const isBusy =
    updateSettingsMutation.isPending ||
    addParticipantsMutation.isPending ||
    startMutation.isPending ||
    resetMutation.isPending ||
    saveScoreMutation.isPending

  return {
    tournament,
    participants,
    matches,
    previewMatches,
    matchGames,
    standings,
    isLoading: query.isLoading,
    isBusy,
    errorMessage: query.error instanceof Error ? query.error.message : null,
    actionError,
    copiedShareLink,
    selectedMatch,
    selectedParticipantA,
    selectedParticipantB,
    selectedMatchGames,
    editingLogoParticipant,
    bracketRef,
    setSelectedMatch,
    setEditingLogoParticipant,
    handleUpdateSettings,
    handleAddParticipants,
    handleRemoveParticipant,
    handleUpdateParticipantLogo,
    handleShuffleParticipants,
    handleSwapParticipants,
    handleStartTournament,
    handleResetBracket,
    handleSaveScore,
    handleCopyShareLink,
  }
}
