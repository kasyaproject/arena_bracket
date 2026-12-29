import type { Game } from '@/types'

export interface GameWithCount extends Game {
  tournamentCount: number
  hasCustomUi: boolean
}

export interface UseGameHubReturn {
  games: GameWithCount[]
  categories: string[]
  selectedCategory: string
  setSelectedCategory: (category: string) => void
  searchQuery: string
  setSearchQuery: (value: string) => void
  isLoading: boolean
  errorMessage: string | null
}
