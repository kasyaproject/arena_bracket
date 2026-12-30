import { useCallback, useMemo, useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useParams } from 'react-router'
import type { ScoreInputSubmitPayload } from '@/components/score-input/types'
import { useAuth } from '@/hooks/use-auth'
import { useGameTheme } from '@/hooks/use-game-theme'
import { useTournamentRealtime } from '@/hooks/use-tournament-realtime'
import {
  addParticipants,
  checkIsTournamentEditor,
  fetchTournamentDetailsById,
  fetchTournamentEditors,
  getMatchSlotKey,
  regenerateEditInviteToken,
  removeParticipant,
  removeTournamentEditor,
  resetTournamentBracket,
  saveMatchResult,
  startTournamentBracket,
  updateParticipantLogo,
  updateParticipantSeeds,
  updateTournamentSettings,
  updateTournamentVisibility,
} from '@/lib/api/tournaments'
import type { DraftMatchOverride } from '@/lib/api/tournaments'
import type {
  BestOfValue,
  Match,
  MatchGame,
  Participant,
  RoundBestOfConfig,
  ScoreFormat,
  TournamentDetails,
  TournamentEditor,
  TournamentFormat,
  TournamentVisibility,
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
const EMPTY_EDITORS: TournamentEditor[] = []

export function useTournamentDetail(): UseTournamentDetailReturn {
  const { id } = useParams<{ id: string }>()
  const { user, isLoading: isAuthLoading } = useAuth()
  const queryClient = useQueryClient()
  const bracketRef = useRef<HTMLDivElement | null>(null)
  const draftPrizePatchRef = useRef<Record<string, unknown> | null>(null)

  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null)
  const [editingLogoParticipant, setEditingLogoParticipant] = useState<Participant | null>(null)
  const [copiedShareLink, setCopiedShareLink] = useState(false)
  const [copiedEditLink, setCopiedEditLink] = useState(false)
  const [isShareAccessOpen, setIsShareAccessOpen] = useState(false)
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false)
  const [isPrizeModalOpen, setIsPrizeModalOpen] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)
  const [draftSeeds, setDraftSeeds] = useState<Record<string, number>>({})
  const [draftMatchOverrides, setDraftMatchOverrides] = useState<
    Record<string, DraftMatchOverride>
  >({})

  const queryKey = useMemo(() => ['tournament', 'detail', id] as const, [id])
  const editorsQueryKey = useMemo(() => ['tournament', 'editors', id] as const, [id])

  const query = useQuery({
    queryKey,
    queryFn: () => fetchTournamentDetailsById(id!),
    enabled: Boolean(id),
  })

  const loadedTournament = query.data?.tournament ?? null
  useGameTheme(loadedTournament?.game)
  const isOwner = Boolean(user && loadedTournament && loadedTournament.ownerId === user.id)

  const isEditorQuery = useQuery({
    queryKey: ['tournament', 'is-editor', id, user?.id],
    queryFn: () => checkIsTournamentEditor(id!, user!.id),
    enabled: Boolean(id && user?.id && loadedTournament && !isOwner),
  })

  const editorsQuery = useQuery({
    queryKey: editorsQueryKey,
    queryFn: () => fetchTournamentEditors(id!),
    enabled: Boolean(id && isOwner),
  })

  const isEditor = Boolean(isEditorQuery.data)
  const canEdit = isOwner || isEditor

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
      startDate?: string | null
      endDate?: string | null
      metadata?: Record<string, unknown>
    }) =>
      updateTournamentSettings({
        id: id!,
        ...input,
      }),
    onSuccess: invalidateDetail,
  })

  const silentUpdateSettingsMutation = useMutation({
    meta: { silent: true },
    mutationFn: (input: {
      format: TournamentFormat
      scoreFormat: ScoreFormat
      bestOf: BestOfValue | null
      roundBestOf: RoundBestOfConfig
      hasThirdPlaceMatch: boolean
      startDate?: string | null
      endDate?: string | null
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
      let targetTournament = query.data.tournament
      if (draftPrizePatchRef.current) {
        targetTournament = await updateTournamentSettings({
          id: targetTournament.id,
          format: targetTournament.format,
          scoreFormat: targetTournament.scoreFormat,
          bestOf: targetTournament.bestOf,
          roundBestOf: targetTournament.roundBestOf,
          hasThirdPlaceMatch: targetTournament.hasThirdPlaceMatch,
          metadata: {
            ...targetTournament.metadata,
            ...draftPrizePatchRef.current,
          },
        })
      }
      if (Object.keys(draftSeeds).length > 0) {
        await updateParticipantSeeds(seededParticipants)
      }
      await startTournamentBracket(
        targetTournament,
        seededParticipants,
        draftMatchOverrides,
      )
    },
    onSuccess: async () => {
      draftPrizePatchRef.current = null
      setDraftSeeds({})
      setDraftMatchOverrides({})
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
        scheduledAt: payload.scheduledAt,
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

  const updateVisibilityMutation = useMutation({
    mutationFn: (visibility: TournamentVisibility) =>
      updateTournamentVisibility(id!, visibility),
    onSuccess: async () => {
      await Promise.all([
        invalidateDetail(),
        queryClient.invalidateQueries({ queryKey: ['tournaments', 'public'] }),
        queryClient.invalidateQueries({ queryKey: ['tournaments', 'mine'] }),
      ])
    },
  })

  const regenerateTokenMutation = useMutation({
    mutationFn: () => regenerateEditInviteToken(id!),
    onSuccess: invalidateDetail,
  })

  const removeEditorMutation = useMutation({
    mutationFn: (userId: string) => removeTournamentEditor(id!, userId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: editorsQueryKey })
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
    const generated = generateBracket({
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
    return generated.map((match) => {
      const override = draftMatchOverrides[getMatchSlotKey(match)]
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
  }, [tournament, participants, draftMatchOverrides])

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
    startDate?: string | null
    endDate?: string | null
    metadata?: Record<string, unknown>
  }) {
    await runAction(() => updateSettingsMutation.mutateAsync(input))
  }

  async function handleSilentUpdateSettings(input: {
    format: TournamentFormat
    scoreFormat: ScoreFormat
    bestOf: BestOfValue | null
    roundBestOf: RoundBestOfConfig
    hasThirdPlaceMatch: boolean
    startDate?: string | null
    endDate?: string | null
    metadata?: Record<string, unknown>
  }) {
    await runAction(() => silentUpdateSettingsMutation.mutateAsync(input))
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

  const handleDraftPrizeChange = useCallback(
    (metadataPatch: Record<string, unknown> | null) => {
      draftPrizePatchRef.current = metadataPatch
    },
    [],
  )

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
    await runAction(async () => {
      await resetMutation.mutateAsync()
      setIsResetConfirmOpen(false)
    })
  }

  async function handleSaveScore(payload: ScoreInputSubmitPayload) {
    await runAction(() => saveScoreMutation.mutateAsync(payload))
  }

  async function handleSavePreviewMatch(payload: ScoreInputSubmitPayload) {
    if (!selectedMatch) return
    const key = getMatchSlotKey(selectedMatch)
    setDraftMatchOverrides((prev) => ({
      ...prev,
      [key]: {
        scheduledAt: payload.scheduledAt,
        metadata: payload.metadata,
      },
    }))
    setSelectedMatch(null)
  }

  async function handleCopyShareLink() {
    if (!tournament) return
    const url = `${window.location.origin}/b/${tournament.slug}`
    await navigator.clipboard.writeText(url)
    setCopiedShareLink(true)
    window.setTimeout(() => setCopiedShareLink(false), 2000)
  }

  async function handleUpdateVisibility(visibility: TournamentVisibility) {
    if (!isOwner) return
    await runAction(() => updateVisibilityMutation.mutateAsync(visibility))
  }

  async function handleCopyEditLink() {
    if (!tournament?.editInviteToken) return
    const url = `${window.location.origin}/invite/${tournament.editInviteToken}`
    await navigator.clipboard.writeText(url)
    setCopiedEditLink(true)
    window.setTimeout(() => setCopiedEditLink(false), 2000)
  }

  async function handleRegenerateEditLink() {
    if (!isOwner) return
    const confirmed = window.confirm(
      'Buat ulang link akses edit? Link undangan lama tidak akan berlaku lagi (editor yang sudah bergabung tetap memiliki akses sampai dicabut).',
    )
    if (!confirmed) return
    await runAction(() => regenerateTokenMutation.mutateAsync())
  }

  async function handleRemoveEditor(userId: string) {
    if (!isOwner) return
    const confirmed = window.confirm('Cabut akses edit dari akun ini?')
    if (!confirmed) return
    await runAction(() => removeEditorMutation.mutateAsync(userId))
  }

  const isBusy =
    updateSettingsMutation.isPending ||
    addParticipantsMutation.isPending ||
    startMutation.isPending ||
    resetMutation.isPending ||
    saveScoreMutation.isPending ||
    updateVisibilityMutation.isPending ||
    regenerateTokenMutation.isPending ||
    removeEditorMutation.isPending

  const isCheckingAccess =
    isAuthLoading || (Boolean(user && loadedTournament && !isOwner) && isEditorQuery.isLoading)

  return {
    tournament,
    participants,
    matches,
    previewMatches,
    matchGames,
    standings,
    editors: editorsQuery.data ?? EMPTY_EDITORS,
    isOwner,
    isEditor,
    canEdit,
    isLoading: query.isLoading || isCheckingAccess,
    isBusy,
    errorMessage: query.error instanceof Error ? query.error.message : null,
    actionError,
    copiedShareLink,
    copiedEditLink,
    isShareAccessOpen,
    isResetConfirmOpen,
    isPrizeModalOpen,
    selectedMatch,
    selectedParticipantA,
    selectedParticipantB,
    selectedMatchGames,
    editingLogoParticipant,
    bracketRef,
    setSelectedMatch,
    setEditingLogoParticipant,
    setIsShareAccessOpen,
    setIsResetConfirmOpen,
    setIsPrizeModalOpen,
    handleDraftPrizeChange,
    handleSilentUpdateSettings,
    handleUpdateSettings,
    handleAddParticipants,
    handleRemoveParticipant,
    handleUpdateParticipantLogo,
    handleShuffleParticipants,
    handleSwapParticipants,
    handleStartTournament,
    handleResetBracket,
    handleSaveScore,
    handleSavePreviewMatch,
    handleCopyShareLink,
    handleUpdateVisibility,
    handleCopyEditLink,
    handleRegenerateEditLink,
    handleRemoveEditor,
  }
}
