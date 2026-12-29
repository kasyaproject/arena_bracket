import type { Tournament } from '@/types'

export type MyTournamentsTab = 'owned' | 'shared'

export interface UseMyTournamentsReturn {
  activeTab: MyTournamentsTab
  setActiveTab: (tab: MyTournamentsTab) => void
  ownedTournaments: Tournament[]
  sharedTournaments: Tournament[]
  isLoading: boolean
  errorMessage: string | null
  deletingId: string | null
  leavingId: string | null
  handleDelete: (tournament: Tournament) => Promise<void>
  handleLeaveEditor: (tournament: Tournament) => Promise<void>
}
