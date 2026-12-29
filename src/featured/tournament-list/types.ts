import type { Game, Tournament, TournamentFormat, TournamentTier } from '@/types'

export type TournamentSectionKey = 'ongoing' | 'upcoming' | 'completed'

export interface UseTournamentListReturn {
  currentUserId: string | null
  game: Game | null
  tournaments: Tournament[]
  groupedTournaments: Record<TournamentSectionKey, Tournament[]>
  expandedSections: Record<TournamentSectionKey, boolean>
  toggleSection: (key: TournamentSectionKey) => void
  isFilterOpen: boolean
  toggleFilterOpen: () => void
  selectedTier: TournamentTier | 'all'
  setSelectedTier: (value: TournamentTier | 'all') => void
  selectedFormat: TournamentFormat | 'all'
  setSelectedFormat: (value: TournamentFormat | 'all') => void
  selectedDiscipline: string
  setSelectedDiscipline: (value: string) => void
  activeFilterCount: number
  resetFilters: () => void
  isLoading: boolean
  errorMessage: string | null
  deletingId: string | null
  handleDelete: (tournament: Tournament) => Promise<void>
}
