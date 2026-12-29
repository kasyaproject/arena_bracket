import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useAuth } from '@/hooks/use-auth'
import { fetchGames } from '@/lib/api/games'
import { fetchMyTournaments } from '@/lib/api/tournaments'
import { isGameAvailable } from '@/lib/game-profiles'
import type { Game, Tournament } from '@/types'
import type { GameWithCount, UseGameHubReturn } from './types'

const EMPTY_GAMES: Game[] = []
const EMPTY_TOURNAMENTS: Tournament[] = []

export function useGameHub(): UseGameHubReturn {
  const { user } = useAuth()
  const [selectedCategory, setSelectedCategory] = useState('Semua')
  const [searchQuery, setSearchQuery] = useState('')

  const gamesQuery = useQuery({
    queryKey: ['games'],
    queryFn: fetchGames,
  })

  const tournamentsQuery = useQuery({
    queryKey: ['tournaments', 'mine', user?.id],
    queryFn: () => fetchMyTournaments(user!.id),
    enabled: Boolean(user?.id),
  })

  const games = gamesQuery.data ?? EMPTY_GAMES
  const tournaments = tournamentsQuery.data ?? EMPTY_TOURNAMENTS

  const categories = useMemo(() => {
    const unique = Array.from(new Set(games.map((g) => g.category)))
    return ['Semua', ...unique]
  }, [games])

  const enrichedGames = useMemo<GameWithCount[]>(() => {
    const normalizedSearch = searchQuery.trim().toLowerCase()

    return games
      .map((game) => {
        const count = tournaments.filter(
          (t) =>
            t.gameId === game.id ||
            t.game.toLowerCase().trim() === game.name.toLowerCase().trim(),
        ).length
        return {
          ...game,
          tournamentCount: count,
          hasCustomUi: isGameAvailable(game.name),
        }
      })
      .filter((game) => {
        if (selectedCategory !== 'Semua' && game.category !== selectedCategory) {
          return false
        }
        if (normalizedSearch && !game.name.toLowerCase().includes(normalizedSearch)) {
          return false
        }
        return true
      })
      .sort((a, b) => {
        if (a.hasCustomUi !== b.hasCustomUi) {
          return a.hasCustomUi ? -1 : 1
        }
        if (b.tournamentCount !== a.tournamentCount) {
          return b.tournamentCount - a.tournamentCount
        }
        return a.name.localeCompare(b.name)
      })
  }, [games, tournaments, selectedCategory, searchQuery])

  const error = gamesQuery.error ?? tournamentsQuery.error

  return {
    games: enrichedGames,
    categories,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    isLoading: gamesQuery.isLoading || tournamentsQuery.isLoading,
    errorMessage: error instanceof Error ? error.message : null,
  }
}
