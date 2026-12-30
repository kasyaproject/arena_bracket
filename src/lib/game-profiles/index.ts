import { BILLIARD_PROFILE } from './billiard'
import type { GameProfile } from './types'

const DEFAULT_PROFILE: GameProfile = {
  key: 'default',
  label: 'Umum',
  matchKeywords: [],
  accentBadgeClass: 'border-indigo-500/40 bg-indigo-500/15 text-indigo-300',
  theme: {
    connectorDecidedColor: '#ff5500',
    connectorPendingColor: '#3a3a46',
  },
}

const REGISTERED_PROFILES: GameProfile[] = [BILLIARD_PROFILE]

export function getGameProfile(gameName: string): GameProfile {
  const normalized = gameName.toLowerCase().trim()
  for (const profile of REGISTERED_PROFILES) {
    if (profile.matchKeywords.some((keyword) => normalized.includes(keyword))) {
      return profile
    }
  }
  return DEFAULT_PROFILE
}

export function isGameAvailable(gameName: string): boolean {
  return getGameProfile(gameName).key !== 'default'
}

export {
  BILLIARD_DISCIPLINES,
  BILLIARD_PROFILE,
  BILLIARD_RACE_TO_OPTIONS,
  SNOOKER_BALL_KEYS,
  SNOOKER_BALL_POINTS,
  calculateSnookerPoints,
  getBilliardMatchMetadata,
  getBilliardTournamentMetadata,
  getPoolBallsForDiscipline,
} from './billiard'
export type { SnookerBallKey } from './billiard'
export type {
  BilliardDiscipline,
  BilliardMatchMetadata,
  BilliardRackLog,
  BilliardTournamentMetadata,
  GameProfile,
  GameProfileKey,
} from './types'
