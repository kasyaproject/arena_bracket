import { useState } from 'react'
import type { FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { useAuth } from '@/hooks/use-auth'
import { fetchGames } from '@/lib/api/games'
import { createTournament } from '@/lib/api/tournaments'
import { getGameProfile, isGameAvailable } from '@/lib/game-profiles'
import type { Game, TournamentTier, TournamentVisibility } from '@/types'
import { MAX_PARTICIPANTS } from '@/utils/bracket'
import { formatPrizeAmount, parsePrizeDigits } from '@/utils/prize-pool'
import type { PrizeCurrency } from '@/utils/prize-pool'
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
  const [visibility, setVisibility] = useState<TournamentVisibility>('public')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [prizeCurrency, setPrizeCurrency] = useState<PrizeCurrency>('IDR')
  const [prizePoolAmount, setPrizePoolAmount] = useState(0)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const gamesQuery = useQuery({
    queryKey: ['games'],
    queryFn: fetchGames,
    enabled: isOpen,
  })

  const allGames = gamesQuery.data ?? EMPTY_GAMES
  const availableGames = allGames.filter((g) => isGameAvailable(g.name))
  const lockedGames = allGames.filter((g) => !isGameAvailable(g.name))
  const games = [...availableGames, ...lockedGames]
  const effectiveGameId =
    selectedGameId || defaultGameId || (availableGames.length === 1 ? availableGames[0].id : '')

  const createMutation = useMutation({
    mutationFn: createTournament,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['tournaments', 'mine'] }),
        queryClient.invalidateQueries({ queryKey: ['tournaments', 'public'] }),
      ])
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

    const selectedGame = allGames.find((g) => g.id === effectiveGameId)
    if (!selectedGame || !isGameAvailable(selectedGame.name)) {
      setErrorMessage('Silakan pilih Game / Cabang yang tersedia.')
      return
    }

    if (startDate && endDate && endDate < startDate) {
      setErrorMessage('Tanggal berakhir tidak boleh sebelum tanggal mulai.')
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
        visibility,
        startDate: startDate || null,
        endDate: endDate || null,
        metadata: {
          tier,
          prizeCurrency,
          ...(prizePoolAmount > 0
            ? {
                prizePoolAmount,
                prizePool: formatPrizeAmount(prizePoolAmount, prizeCurrency),
              }
            : {}),
          ...(isBilliard ? { discipline: '9-Ball', defaultRaceTo: 5 } : {}),
        },
      })
      setName('')
      setSelectedGameId('')
      setStartDate('')
      setEndDate('')
      setPrizePoolAmount(0)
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
    selectedGameId: effectiveGameId,
    setSelectedGameId,
    tier,
    setTier,
    visibility,
    setVisibility,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    prizeCurrency,
    setPrizeCurrency,
    prizePoolAmount,
    setPrizePoolRaw: (raw: string) => setPrizePoolAmount(parsePrizeDigits(raw)),
    isSubmitting: createMutation.isPending,
    errorMessage,
    handleSubmit,
  }
}
