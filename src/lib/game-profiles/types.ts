export type GameProfileKey = 'default' | 'billiard'

export type BilliardDiscipline = '9-Ball' | '8-Ball' | '10-Ball' | 'Snooker'

export interface BilliardTournamentMetadata {
  discipline?: BilliardDiscipline
  defaultRaceTo?: number
}

export interface BilliardRackLog {
  rackNumber: number
  winnerSide: 'A' | 'B' | null
  pottedByA: string[]
  pottedByB: string[]
}

export interface BilliardMatchMetadata {
  raceTo?: number
  tableNumber?: string
  discipline?: BilliardDiscipline
  note?: string
  racks?: BilliardRackLog[]
}

export interface GameThemeTokens {
  connectorDecidedColor: string
  connectorPendingColor: string
}

export interface GameProfile {
  key: GameProfileKey
  label: string
  matchKeywords: string[]
  accentBadgeClass: string
  theme: GameThemeTokens
}
