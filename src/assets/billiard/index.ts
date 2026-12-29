import ball1 from './pool/ball-1.svg'
import ball2 from './pool/ball-2.svg'
import ball3 from './pool/ball-3.svg'
import ball4 from './pool/ball-4.svg'
import ball5 from './pool/ball-5.svg'
import ball6 from './pool/ball-6.svg'
import ball7 from './pool/ball-7.svg'
import ball8 from './pool/ball-8.svg'
import ball9 from './pool/ball-9.svg'
import ball10 from './pool/ball-10.svg'
import ball11 from './pool/ball-11.svg'
import ball12 from './pool/ball-12.svg'
import ball13 from './pool/ball-13.svg'
import ball14 from './pool/ball-14.svg'
import ball15 from './pool/ball-15.svg'
import cueBall from './pool/cue-ball.svg'

import snookerBlack from './snooker/black.svg'
import snookerBlue from './snooker/blue.svg'
import snookerBrown from './snooker/brown.svg'
import snookerCue from './snooker/cue.svg'
import snookerGreen from './snooker/green.svg'
import snookerPink from './snooker/pink.svg'
import snookerRed from './snooker/red.svg'
import snookerYellow from './snooker/yellow.svg'

import type8Ball from './types/8-ball.svg'
import type9Ball from './types/9-ball.svg'
import type10Ball from './types/10-ball.svg'
import typeSnooker from './types/snooker.svg'
import type { BilliardDiscipline } from '@/lib/game-profiles'

export const POOL_BALL_ASSETS = {
  cue: cueBall,
  1: ball1,
  2: ball2,
  3: ball3,
  4: ball4,
  5: ball5,
  6: ball6,
  7: ball7,
  8: ball8,
  9: ball9,
  10: ball10,
  11: ball11,
  12: ball12,
  13: ball13,
  14: ball14,
  15: ball15,
} as const

export const SNOOKER_BALL_ASSETS = {
  cue: snookerCue,
  red: snookerRed,
  yellow: snookerYellow,
  green: snookerGreen,
  brown: snookerBrown,
  blue: snookerBlue,
  pink: snookerPink,
  black: snookerBlack,
} as const

export const BILLIARD_TYPE_ASSETS: Record<BilliardDiscipline, string> = {
  '8-Ball': type8Ball,
  '9-Ball': type9Ball,
  '10-Ball': type10Ball,
  Snooker: typeSnooker,
}
