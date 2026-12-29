import type { Tournament, TournamentEditor, TournamentVisibility } from '@/types'

export interface ShareAccessModalProps {
  isOpen: boolean
  tournament: Tournament
  editors: TournamentEditor[]
  copiedShareLink: boolean
  copiedEditLink: boolean
  isBusy: boolean
  onClose: () => void
  onUpdateVisibility: (visibility: TournamentVisibility) => Promise<void>
  onCopyShareLink: () => Promise<void>
  onCopyEditLink: () => Promise<void>
  onRegenerateEditLink: () => Promise<void>
  onRemoveEditor: (userId: string) => Promise<void>
}
