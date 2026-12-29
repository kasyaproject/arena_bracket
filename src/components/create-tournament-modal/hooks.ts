import { useState } from 'react'
import type { FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { useAuth } from '@/hooks/use-auth'
import { fetchGames } from '@/lib/api/games'
import { createTournament } from '@/lib/api/tournaments'
import { getGameProfile } from '@/lib/game-profiles'
import type { Game, TournamentTier } from '@/types'
import { MAX_PARTICIPANTS } from '@/utils/bracket'
import type { UseCreateTournamentModalReturn } from './types'

const EMPTY_GAMES: Game[] = []

export function useCreateTournamentModal(
  isOpen: boolean,
  defaultGameId: string | undefined,
  onClose: () => void,
): UseCreateTournamentModalReturn {
  const { user } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [name, setName] = useState('')
  const [selectedGameId, setSelectedGameId] = useState(defaultGameId ?? '')
  const [tier, setTier] = useState<TournamentTier>('C')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const gamesQuery = useQuery({
    queryKey: ['games'],
    queryFn: fetchGames,
    enabled: isOpen,
  })

  const games = gamesQuery.data ?? EMPTY_GAMES

  const createMutation = useMutation({
    mutationFn: createTournament,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['tournaments', 'mine'] })
    },
  })

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!user) return

    setErrorMessage(null)

    if (!name.trim()) {
      setErrorMessage('Nama turnamen wajib diisi.')
      return
    }

    const selectedGame = games.find((g) => g.id === selectedGameId)
    if (!selectedGame) {
      setErrorMessage('Silakan pilih Game / Cabang terlebih dahulu.')
      return
    }

    try {
      const isBilliard = getGameProfile(selectedGame.name).key === 'billiard'
      const effectiveScoreFormat = isBilliard ? 'score' : selectedGame.defaultScoreFormat
      const created = await createMutation.mutateAsync({
        ownerId: user.id,
        name,
        game: selectedGame.name,
        gameId: selectedGame.id,
        maxParticipants: MAX_PARTICIPANTS,
        scoreFormat: effectiveScoreFormat,
        bestOf: effectiveScoreFormat === 'best-of' ? 3 : null,
        roundBestOf: {},
        hasThirdPlaceMatch: false,
        metadata: {
          tier,
          ...(isBilliard ? { discipline: '9-Ball', defaultRaceTo: 5 } : {}),
        },
      })
      setName('')
      setSelectedGameId('')
      onClose()
      navigate(`/tournaments/${created.id}`)
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Gagal membuat turnamen.')
    }
  }

  return {
    games,
    isLoadingGames: gamesQuery.isLoading,
    name,
    setName,
    selectedGameId,
    setSelectedGameId,
    tier,
    setTier,
    isSubmitting: createMutation.isPending,
    errorMessage,
    handleSubmit,
  }
}
