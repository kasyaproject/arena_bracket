import type { ReactNode } from 'react'
import type { Match, Participant } from '@/types'
import type { PrizeCurrency, PrizeDistribution } from '@/utils/prize-pool'

export interface StandingsBannerProps {
  matches: Match[]
  participants: Participant[]
  prizePool?: string
  prizeCurrency?: PrizeCurrency
  prizeDistribution?: PrizeDistribution
  actionSlot?: ReactNode
}
