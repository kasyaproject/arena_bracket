import type { BilliardDiscipline, BilliardRackLog } from '@/lib/game-profiles'

export interface BilliardRackHistoryProps {
  racks: BilliardRackLog[]
  discipline: BilliardDiscipline
  participantAName: string
  participantBName: string
  activeRackNumber?: number
  onSelectRack?: (rackNumber: number) => void
}
