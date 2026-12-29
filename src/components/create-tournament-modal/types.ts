import type { FormEvent } from 'react'
import type { Game, TournamentTier } from '@/types'

export interface CreateTournamentModalProps {
  isOpen: boolean
  defaultGameId?: string
  onClose: () => void
}

export interface UseCreateTournamentModalReturn {
  games: Game[]
  isLoadingGames: boolean
  name: string
  setName: (value: string) => void
  selectedGameId: string
  setSelectedGameId: (gameId: string) => void
  tier: TournamentTier
  setTier: (tier: TournamentTier) => void
  isSubmitting: boolean
  errorMessage: string | null
  handleSubmit: (event: FormEvent) => Promise<void>
}
