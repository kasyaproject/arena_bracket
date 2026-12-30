import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router'
import { useGameTheme } from '@/hooks/use-game-theme'
import { fetchGames } from '@/lib/api/games'
import { fetchPublicTournaments } from '@/lib/api/tournaments'
import { getBilliardTournamentMetadata, getGameProfile } from '@/lib/game-profiles'
import type { Game, Tournament, TournamentFormat, TournamentTier } from '@/types'
import { getTournamentTier } from '@/utils/tier'
import type { TournamentSectionKey, UseTournamentListReturn } from './types'

const EMPTY_GAMES: Game[] = []
const EMPTY_TOURNAMENTS: Tournament[] = []

export function useTournamentList(): UseTournamentListReturn {
  const { gameId } = useParams<{ gameId: string }>()

  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [selectedTier, setSelectedTier] = useState<TournamentTier | 'all'>('all')
  const [selectedFormat, setSelectedFormat] = useState<TournamentFormat | 'all'>('all')
  const [selectedDiscipline, setSelectedDiscipline] = useState<string>('all')
  const [expandedSections, setExpandedSections] = useState<
    Record<TournamentSectionKey, boolean>
  >({
    ongoing: true,
    upcoming: true,
    completed: true,
  })

  const gamesQuery = useQuery({
    queryKey: ['games'],
    queryFn: fetchGames,
  })

  const tournamentsQuery = useQuery({
    queryKey: ['tournaments', 'public'],
    queryFn: fetchPublicTournaments,
  })

  const games = gamesQuery.data ?? EMPTY_GAMES
  const allTournaments = tournamentsQuery.data ?? EMPTY_TOURNAMENTS

  const game = useMemo(
    () => (gameId ? (games.find((g) => g.id === gameId) ?? null) : null),
    [games, gameId],
  )

  useGameTheme(game?.name)

  const gameTournaments = useMemo(() => {
    if (!game) return allTournaments
    return allTournaments.filter(
      (t) =>
        t.gameId === game.id ||
        t.game.toLowerCase().trim() === game.name.toLowerCase().trim(),
    )
  }, [allTournaments, game])

  const filteredTournaments = useMemo(() => {
    return gameTournaments.filter((tournament) => {
      if (selectedTier !== 'all' && getTournamentTier(tournament.metadata) !== selectedTier) {
        return false
      }
      if (selectedFormat !== 'all' && tournament.format !== selectedFormat) {
        return false
      }
      if (
        selectedDiscipline !== 'all' &&
        getGameProfile(tournament.game).key === 'billiard'
      ) {
        const meta = getBilliardTournamentMetadata(tournament.metadata)
        if (meta.discipline !== selectedDiscipline) return false
      }
      return true
    })
  }, [gameTournaments, selectedTier, selectedFormat, selectedDiscipline])

  const groupedTournaments = useMemo<Record<TournamentSectionKey, Tournament[]>>(
    () => ({
      ongoing: filteredTournaments.filter((t) => t.status === 'ongoing'),
      upcoming: filteredTournaments.filter((t) => t.status === 'draft'),
      completed: filteredTournaments.filter((t) => t.status === 'finished'),
    }),
    [filteredTournaments],
  )

  const activeFilterCount =
    (selectedTier !== 'all' ? 1 : 0) +
    (selectedFormat !== 'all' ? 1 : 0) +
    (selectedDiscipline !== 'all' ? 1 : 0)

  function toggleSection(key: TournamentSectionKey) {
    setExpandedSections((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  function resetFilters() {
    setSelectedTier('all')
    setSelectedFormat('all')
    setSelectedDiscipline('all')
  }

  const error = gamesQuery.error ?? tournamentsQuery.error

  return {
    game,
    tournaments: filteredTournaments,
    groupedTournaments,
    expandedSections,
    toggleSection,
    isFilterOpen,
    toggleFilterOpen: () => setIsFilterOpen((prev) => !prev),
    selectedTier,
    setSelectedTier,
    selectedFormat,
    setSelectedFormat,
    selectedDiscipline,
    setSelectedDiscipline,
    activeFilterCount,
    resetFilters,
    isLoading: gamesQuery.isLoading || tournamentsQuery.isLoading,
    errorMessage: error instanceof Error ? error.message : null,
  }
}
