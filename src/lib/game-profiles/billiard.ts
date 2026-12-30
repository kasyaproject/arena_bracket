import type {
  BilliardDiscipline,
  BilliardMatchMetadata,
  BilliardRackLog,
  BilliardTournamentMetadata,
  GameProfile,
} from './types'

export const BILLIARD_DISCIPLINES: BilliardDiscipline[] = [
  '9-Ball',
  '8-Ball',
  '10-Ball',
  'Snooker',
]

export const BILLIARD_RACE_TO_OPTIONS = [1, 3, 5, 7, 9, 11, 13] as const

export const SNOOKER_BALL_KEYS = [
  'red',
  'yellow',
  'green',
  'brown',
  'blue',
  'pink',
  'black',
] as const

export type SnookerBallKey = (typeof SNOOKER_BALL_KEYS)[number]

export const SNOOKER_BALL_POINTS: Record<SnookerBallKey, number> = {
  red: 1,
  yellow: 2,
  green: 3,
  brown: 4,
  blue: 5,
  pink: 6,
  black: 7,
}

export const BILLIARD_PROFILE: GameProfile = {
  key: 'billiard',
  label: 'Billiard',
  matchKeywords: ['billiard', 'biliar', 'pool', 'snooker'],
  accentBadgeClass: 'border-sky-500/40 bg-sky-500/15 text-sky-300',
  theme: {
    connectorDecidedColor: '#38bdf8',
    connectorPendingColor: '#25587a',
  },
}

export function getPoolBallsForDiscipline(discipline: BilliardDiscipline): number[] {
  if (discipline === '9-Ball') return [1, 2, 3, 4, 5, 6, 7, 8, 9]
  if (discipline === '10-Ball') return [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
  if (discipline === '8-Ball') return [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]
  return []
}

export function calculateSnookerPoints(balls: string[]): number {
  return balls.reduce((sum, key) => {
    const pts = SNOOKER_BALL_POINTS[key as SnookerBallKey] ?? 0
    return sum + pts
  }, 0)
}

export function getBilliardTournamentMetadata(
  raw: Record<string, unknown> | undefined,
): Required<BilliardTournamentMetadata> {
  const discipline =
    typeof raw?.discipline === 'string' &&
    BILLIARD_DISCIPLINES.includes(raw.discipline as BilliardDiscipline)
      ? (raw.discipline as BilliardDiscipline)
      : '9-Ball'

  const defaultRaceTo =
    typeof raw?.defaultRaceTo === 'number' && raw.defaultRaceTo >= 1
      ? raw.defaultRaceTo
      : 5

  return { discipline, defaultRaceTo }
}

function parseRacks(rawRacks: unknown): BilliardRackLog[] {
  if (!Array.isArray(rawRacks)) return []
  return rawRacks
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .map((item, idx): BilliardRackLog => {
      const winnerSide: 'A' | 'B' | null =
        item.winnerSide === 'A' ? 'A' : item.winnerSide === 'B' ? 'B' : null
      return {
        rackNumber: typeof item.rackNumber === 'number' ? item.rackNumber : idx + 1,
        winnerSide,
        pottedByA: Array.isArray(item.pottedByA) ? item.pottedByA.map(String) : [],
        pottedByB: Array.isArray(item.pottedByB) ? item.pottedByB.map(String) : [],
      }
    })
    .sort((a, b) => a.rackNumber - b.rackNumber)
}

export function getBilliardMatchMetadata(
  raw: Record<string, unknown> | undefined,
  tournamentDefaults: Required<BilliardTournamentMetadata>,
): Required<BilliardMatchMetadata> {
  const raceTo =
    typeof raw?.raceTo === 'number' && raw.raceTo >= 1
      ? raw.raceTo
      : tournamentDefaults.defaultRaceTo

  const tableNumber = typeof raw?.tableNumber === 'string' ? raw.tableNumber : ''
  const discipline =
    typeof raw?.discipline === 'string' &&
    BILLIARD_DISCIPLINES.includes(raw.discipline as BilliardDiscipline)
      ? (raw.discipline as BilliardDiscipline)
      : tournamentDefaults.discipline
  const note = typeof raw?.note === 'string' ? raw.note : ''
  const racks = parseRacks(raw?.racks)

  return { raceTo, tableNumber, discipline, note, racks }
}
