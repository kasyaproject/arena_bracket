import type { Participant } from '@/types'

export interface ParticipantManagerProps {
  participants: Participant[]
  maxParticipants: number
  isBusy: boolean
  onAddParticipants: (names: string[]) => Promise<void>
  onRemoveParticipant: (participantId: string) => Promise<void>
  onEditParticipantLogo: (participant: Participant) => void
}
