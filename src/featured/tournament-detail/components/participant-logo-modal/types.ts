import type { Participant } from '@/types'

export interface ParticipantLogoModalProps {
  participant: Participant | null
  isSaving: boolean
  onClose: () => void
  onSaveLogo: (participantId: string, logoUrl: string | null) => Promise<void>
}
