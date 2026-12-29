import type {
  BestOfValue,
  Match,
  MatchGame,
  MatchSlot,
  Participant,
  RoundBestOfConfig,
  TournamentFormat,
  TournamentStandings,
} from '@/types'

export const MIN_PARTICIPANTS = 2
export const MAX_PARTICIPANTS = 64

export function nextPowerOfTwo(n: number): number {
  let size = 1
  while (size < n) {
    size *= 2
  }
  return size
}

export function buildSeedOrder(bracketSize: number): number[] {
  if (bracketSize <= 1) return [1]
  let order = [1, 2]
  while (order.length < bracketSize) {
    const nextSize = order.length * 2
    const nextOrder: number[] = []
    for (const seed of order) {
      nextOrder.push(seed, nextSize + 1 - seed)
    }
    order = nextOrder
  }
  return order
}

export function shuffleParticipants(
  participants: Participant[],
  randomFn: () => number = Math.random,
): Participant[] {
  const copy = [...participants]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(randomFn() * (i + 1))
    const temp = copy[i]
    copy[i] = copy[j]
    copy[j] = temp
  }
  return copy.map((participant, index) => ({
    ...participant,
    seed: index + 1,
  }))
}

export interface GenerateBracketParams {
  tournamentId: string
  participants: Participant[]
  format?: TournamentFormat
  hasThirdPlaceMatch: boolean
  defaultBestOf?: BestOfValue | null
  roundBestOf?: RoundBestOfConfig
  createId?: () => string
}

function resolveSingleElimRoundBestOf(
  round: number,
  totalRounds: number,
  defaultBestOf: BestOfValue | null,
  roundBestOf?: RoundBestOfConfig,
): BestOfValue | null {
  if (defaultBestOf === null) return null
  const remaining = totalRounds - round
  if (remaining === 0 && roundBestOf?.final) return roundBestOf.final
  if (remaining === 1 && roundBestOf?.semifinal) return roundBestOf.semifinal
  return defaultBestOf
}

function generateSingleEliminationBracket({
  tournamentId,
  participants,
  hasThirdPlaceMatch,
  defaultBestOf = null,
  roundBestOf,
  createId = () => crypto.randomUUID(),
}: GenerateBracketParams): Match[] {
  const sorted = [...participants].sort((a, b) => a.seed - b.seed)
  const bracketSize = nextPowerOfTwo(sorted.length)
  const totalRounds = Math.log2(bracketSize)
  const seedOrder = buildSeedOrder(bracketSize)

  const rounds: Match[][] = []

  for (let round = 1; round <= totalRounds; round += 1) {
    const matchesInRound = bracketSize / 2 ** round
    const roundMatches: Match[] = []
    const matchBestOf = resolveSingleElimRoundBestOf(
      round,
      totalRounds,
      defaultBestOf,
      roundBestOf,
    )
    for (let position = 1; position <= matchesInRound; position += 1) {
      roundMatches.push({
        id: createId(),
        tournamentId,
        round,
        position,
        isThirdPlace: false,
        bracketSection: 'upper',
        bestOf: matchBestOf,
        participantAId: null,
        participantBId: null,
        scoreA: null,
        scoreB: null,
        winnerId: null,
        nextMatchId: null,
        nextMatchSlot: null,
        loserNextMatchId: null,
        loserNextMatchSlot: null,
        scheduledAt: null,
    metadata: {},
      })
    }
    rounds.push(roundMatches)
  }

  for (let roundIndex = 0; roundIndex < totalRounds - 1; roundIndex += 1) {
    const currentRound = rounds[roundIndex]
    const nextRound = rounds[roundIndex + 1]
    for (let i = 0; i < currentRound.length; i += 1) {
      const targetIndex = Math.floor(i / 2)
      currentRound[i].nextMatchId = nextRound[targetIndex].id
      currentRound[i].nextMatchSlot = i % 2 === 0 ? 'A' : 'B'
    }
  }

  let thirdPlaceMatch: Match | null = null
  if (hasThirdPlaceMatch && totalRounds >= 2) {
    thirdPlaceMatch = {
      id: createId(),
      tournamentId,
      round: totalRounds,
      position: 2,
      isThirdPlace: true,
      bracketSection: 'third-place',
      bestOf: defaultBestOf !== null ? (roundBestOf?.thirdPlace ?? defaultBestOf) : null,
      participantAId: null,
      participantBId: null,
      scoreA: null,
      scoreB: null,
      winnerId: null,
      nextMatchId: null,
      nextMatchSlot: null,
      loserNextMatchId: null,
      loserNextMatchSlot: null,
      scheduledAt: null,
    metadata: {},
    }
    const semifinals = rounds[totalRounds - 2]
    for (let i = 0; i < semifinals.length; i += 1) {
      semifinals[i].loserNextMatchId = thirdPlaceMatch.id
      semifinals[i].loserNextMatchSlot = i % 2 === 0 ? 'A' : 'B'
    }
  }

  const firstRound = rounds[0]
  for (let i = 0; i < firstRound.length; i += 1) {
    const seedA = seedOrder[i * 2]
    const seedB = seedOrder[i * 2 + 1]
    const participantA = sorted[seedA - 1] ?? null
    const participantB = sorted[seedB - 1] ?? null
    firstRound[i].participantAId = participantA?.id ?? null
    firstRound[i].participantBId = participantB?.id ?? null
  }

  const allMatches = rounds.flat()
  if (thirdPlaceMatch) {
    allMatches.push(thirdPlaceMatch)
  }

  const matchById = new Map(allMatches.map((m) => [m.id, m]))

  // Auto-advance round 1 byes
  for (const match of firstRound) {
    const hasA = match.participantAId !== null
    const hasB = match.participantBId !== null
    if (hasA !== hasB) {
      const winnerId = match.participantAId ?? match.participantBId
      match.winnerId = winnerId
      if (match.nextMatchId && winnerId) {
        const nextMatch = matchById.get(match.nextMatchId)
        if (nextMatch) {
          const slot = match.nextMatchSlot ?? (match.position % 2 === 1 ? 'A' : 'B')
          if (slot === 'A') {
            nextMatch.participantAId = winnerId
          } else {
            nextMatch.participantBId = winnerId
          }
        }
      }
    }
  }

  return allMatches
}

function generateDoubleEliminationBracket({
  tournamentId,
  participants,
  defaultBestOf = null,
  roundBestOf,
  createId = () => crypto.randomUUID(),
}: GenerateBracketParams): Match[] {
  const sorted = [...participants].sort((a, b) => a.seed - b.seed)

  // With only 2 participants, just create a single Grand Final match
  if (sorted.length === 2) {
    return [
      {
        id: createId(),
        tournamentId,
        round: 1,
        position: 1,
        isThirdPlace: false,
        bracketSection: 'grand-final',
        bestOf: defaultBestOf !== null ? (roundBestOf?.final ?? defaultBestOf) : null,
        participantAId: sorted[0].id,
        participantBId: sorted[1].id,
        scoreA: null,
        scoreB: null,
        winnerId: null,
        nextMatchId: null,
        nextMatchSlot: null,
        loserNextMatchId: null,
        loserNextMatchSlot: null,
        scheduledAt: null,
    metadata: {},
      },
    ]
  }

  const bracketSize = nextPowerOfTwo(sorted.length)
  const ubRoundsCount = Math.log2(bracketSize)
  const lbRoundsCount = 2 * (ubRoundsCount - 1)
  const seedOrder = buildSeedOrder(bracketSize)

  // 1. Build Upper Bracket rounds
  const ubRounds: Match[][] = []
  for (let round = 1; round <= ubRoundsCount; round += 1) {
    const matchesInRound = bracketSize / 2 ** round
    const isUbFinal = round === ubRoundsCount
    const matchBestOf =
      defaultBestOf !== null
        ? isUbFinal
          ? (roundBestOf?.semifinal ?? defaultBestOf)
          : defaultBestOf
        : null

    const roundMatches: Match[] = []
    for (let position = 1; position <= matchesInRound; position += 1) {
      roundMatches.push({
        id: createId(),
        tournamentId,
        round,
        position,
        isThirdPlace: false,
        bracketSection: 'upper',
        bestOf: matchBestOf,
        participantAId: null,
        participantBId: null,
        scoreA: null,
        scoreB: null,
        winnerId: null,
        nextMatchId: null,
        nextMatchSlot: null,
        loserNextMatchId: null,
        loserNextMatchSlot: null,
        scheduledAt: null,
    metadata: {},
      })
    }
    ubRounds.push(roundMatches)
  }

  for (let r = 0; r < ubRoundsCount - 1; r += 1) {
    const curr = ubRounds[r]
    const next = ubRounds[r + 1]
    for (let i = 0; i < curr.length; i += 1) {
      curr[i].nextMatchId = next[Math.floor(i / 2)].id
      curr[i].nextMatchSlot = i % 2 === 0 ? 'A' : 'B'
    }
  }

  // Seed UB Round 1
  const ubFirstRound = ubRounds[0]
  for (let i = 0; i < ubFirstRound.length; i += 1) {
    const seedA = seedOrder[i * 2]
    const seedB = seedOrder[i * 2 + 1]
    ubFirstRound[i].participantAId = sorted[seedA - 1]?.id ?? null
    ubFirstRound[i].participantBId = sorted[seedB - 1]?.id ?? null
  }

  // 2. Build Lower Bracket rounds
  const lbRounds: Match[][] = []
  for (let lr = 1; lr <= lbRoundsCount; lr += 1) {
    const matchesInRound = bracketSize / 2 ** (Math.floor((lr + 1) / 2) + 1)
    const isLbFinal = lr === lbRoundsCount
    const matchBestOf =
      defaultBestOf !== null
        ? isLbFinal
          ? (roundBestOf?.semifinal ?? defaultBestOf)
          : defaultBestOf
        : null

    const roundMatches: Match[] = []
    for (let position = 1; position <= matchesInRound; position += 1) {
      roundMatches.push({
        id: createId(),
        tournamentId,
        round: lr,
        position,
        isThirdPlace: false,
        bracketSection: 'lower',
        bestOf: matchBestOf,
        participantAId: null,
        participantBId: null,
        scoreA: null,
        scoreB: null,
        winnerId: null,
        nextMatchId: null,
        nextMatchSlot: null,
        loserNextMatchId: null,
        loserNextMatchSlot: null,
        scheduledAt: null,
    metadata: {},
      })
    }
    lbRounds.push(roundMatches)
  }

  // Link LB matches forward
  for (let lrIndex = 0; lrIndex < lbRoundsCount - 1; lrIndex += 1) {
    const curr = lbRounds[lrIndex]
    const next = lbRounds[lrIndex + 1]
    const isOddRound = (lrIndex + 1) % 2 === 1
    for (let i = 0; i < curr.length; i += 1) {
      if (isOddRound) {
        // Odd LB round feeds directly into same-index match in next (even) LB round, slot B
        curr[i].nextMatchId = next[i].id
        curr[i].nextMatchSlot = 'B'
      } else {
        // Even LB round pairs up into next (odd) LB round
        curr[i].nextMatchId = next[Math.floor(i / 2)].id
        curr[i].nextMatchSlot = i % 2 === 0 ? 'A' : 'B'
      }
    }
  }

  // 3. Link UB losers into LB
  // UB R1 -> LB R1
  const lbFirstRound = lbRounds[0]
  for (let i = 0; i < ubFirstRound.length; i += 1) {
    const targetLb = lbFirstRound[Math.floor(i / 2)]
    ubFirstRound[i].loserNextMatchId = targetLb.id
    ubFirstRound[i].loserNextMatchSlot = i % 2 === 0 ? 'A' : 'B'
  }

  // UB R2..ubRoundsCount -> LB even rounds (2, 4, 6, ...), slot A
  for (let r = 2; r <= ubRoundsCount; r += 1) {
    const ubRound = ubRounds[r - 1]
    const lbTargetRound = lbRounds[2 * (r - 1) - 1]
    const reverseOrder = r % 2 === 0
    for (let i = 0; i < ubRound.length; i += 1) {
      const targetIndex = reverseOrder ? ubRound.length - 1 - i : i
      ubRound[i].loserNextMatchId = lbTargetRound[targetIndex].id
      ubRound[i].loserNextMatchSlot = 'A'
    }
  }

  // 4. Grand Final
  const grandFinal: Match = {
    id: createId(),
    tournamentId,
    round: ubRoundsCount + 1,
    position: 1,
    isThirdPlace: false,
    bracketSection: 'grand-final',
    bestOf: defaultBestOf !== null ? (roundBestOf?.final ?? defaultBestOf) : null,
    participantAId: null,
    participantBId: null,
    scoreA: null,
    scoreB: null,
    winnerId: null,
    nextMatchId: null,
    nextMatchSlot: null,
    loserNextMatchId: null,
    loserNextMatchSlot: null,
    scheduledAt: null,
    metadata: {},
  }

  const ubFinal = ubRounds[ubRoundsCount - 1][0]
  ubFinal.nextMatchId = grandFinal.id
  ubFinal.nextMatchSlot = 'A'

  const lbFinal = lbRounds[lbRoundsCount - 1][0]
  lbFinal.nextMatchId = grandFinal.id
  lbFinal.nextMatchSlot = 'B'

  const allMatches = [...ubRounds.flat(), ...lbRounds.flat(), grandFinal]
  const matchById = new Map(allMatches.map((m) => [m.id, m]))

  // 5. Auto-advance UB R1 BYEs
  const isUbR1Bye = new Set<string>()
  for (const match of ubFirstRound) {
    const hasA = match.participantAId !== null
    const hasB = match.participantBId !== null
    if (hasA !== hasB) {
      isUbR1Bye.add(match.id)
      const winnerId = match.participantAId ?? match.participantBId
      match.winnerId = winnerId
      match.loserNextMatchId = null
      match.loserNextMatchSlot = null
      if (match.nextMatchId && winnerId) {
        const nextMatch = matchById.get(match.nextMatchId)
        if (nextMatch) {
          const slot = match.nextMatchSlot ?? 'A'
          if (slot === 'A') {
            nextMatch.participantAId = winnerId
          } else {
            nextMatch.participantBId = winnerId
          }
        }
      }
    }
  }

  // 6. Prune / bypass LB matches that have 0 or 1 real feeder due to UB R1 BYEs
  const removedIds = new Set<string>()
  const bypassIfSingleOrZeroFeeder = () => {
    let changed = true
    while (changed) {
      changed = false
      for (const lbMatch of lbRounds.flat()) {
        if (removedIds.has(lbMatch.id)) continue
        // Count active feeders pointing to this LB match
        const winnerFeeders = allMatches.filter(
          (m) => !removedIds.has(m.id) && m.nextMatchId === lbMatch.id,
        )
        const loserFeeders = allMatches.filter(
          (m) => !removedIds.has(m.id) && m.loserNextMatchId === lbMatch.id,
        )
        const totalFeeders = winnerFeeders.length + loserFeeders.length

        if (totalFeeders === 0) {
          removedIds.add(lbMatch.id)
          changed = true
        } else if (totalFeeders === 1 && lbMatch.nextMatchId) {
          // Bypass this LB match directly into its nextMatch
          if (winnerFeeders.length === 1) {
            winnerFeeders[0].nextMatchId = lbMatch.nextMatchId
            winnerFeeders[0].nextMatchSlot = lbMatch.nextMatchSlot
          } else if (loserFeeders.length === 1) {
            loserFeeders[0].loserNextMatchId = lbMatch.nextMatchId
            loserFeeders[0].loserNextMatchSlot = lbMatch.nextMatchSlot
          }
          removedIds.add(lbMatch.id)
          changed = true
        }
      }
    }
  }
  bypassIfSingleOrZeroFeeder()

  // Re-number remaining LB rounds sequentially (1..K) so UI has no empty columns
  const remainingMatches = allMatches.filter((m) => !removedIds.has(m.id))
  const remainingLbRounds = Array.from(
    new Set(
      remainingMatches.filter((m) => m.bracketSection === 'lower').map((m) => m.round),
    ),
  ).sort((a, b) => a - b)

  const lbRoundRemap = new Map(remainingLbRounds.map((oldRound, idx) => [oldRound, idx + 1]))
  for (const match of remainingMatches) {
    if (match.bracketSection === 'lower') {
      match.round = lbRoundRemap.get(match.round) ?? match.round
    }
  }

  return remainingMatches
}

export function generateBracket(params: GenerateBracketParams): Match[] {
  if (
    params.participants.length < MIN_PARTICIPANTS ||
    params.participants.length > MAX_PARTICIPANTS
  ) {
    throw new Error(
      `Jumlah peserta harus antara ${MIN_PARTICIPANTS} sampai ${MAX_PARTICIPANTS}.`,
    )
  }

  if (params.format === 'double-elimination') {
    return generateDoubleEliminationBracket(params)
  }

  return generateSingleEliminationBracket(params)
}

export interface ScoreMatchResult {
  scoreA: number
  scoreB: number
  winnerId: string
  loserId: string
}

export function resolveScoreMatch(params: {
  participantAId: string | null
  participantBId: string | null
  scoreA: number | null
  scoreB: number | null
}): ScoreMatchResult {
  const { participantAId, participantBId, scoreA, scoreB } = params
  if (!participantAId || !participantBId) {
    throw new Error('Kedua peserta harus sudah terisi sebelum memasukkan skor.')
  }
  if (scoreA === null || scoreB === null || !Number.isFinite(scoreA) || !Number.isFinite(scoreB)) {
    throw new Error('Skor kedua peserta harus diisi.')
  }
  if (scoreA < 0 || scoreB < 0) {
    throw new Error('Skor tidak boleh negatif.')
  }
  if (scoreA === scoreB) {
    throw new Error('Skor tidak boleh seri pada format single elimination.')
  }

  const aWins = scoreA > scoreB
  return {
    scoreA,
    scoreB,
    winnerId: aWins ? participantAId : participantBId,
    loserId: aWins ? participantBId : participantAId,
  }
}

export interface GameScoreInput {
  id?: string
  gameNumber: number
  scoreA: number | null
  scoreB: number | null
  winnerId?: string | null
}

export interface BestOfMatchResult {
  winsA: number
  winsB: number
  winsNeeded: number
  winnerId: string | null
  loserId: string | null
  isComplete: boolean
  games: Array<{
    id?: string
    gameNumber: number
    scoreA: number | null
    scoreB: number | null
    winnerId: string | null
  }>
}

export function resolveBestOfMatch(params: {
  participantAId: string | null
  participantBId: string | null
  bestOf: BestOfValue
  games: GameScoreInput[]
}): BestOfMatchResult {
  const { participantAId, participantBId, bestOf, games } = params
  if (!participantAId || !participantBId) {
    throw new Error('Kedua peserta harus sudah terisi sebelum memasukkan skor.')
  }

  const winsNeeded = Math.ceil(bestOf / 2)
  let winsA = 0
  let winsB = 0

  const sortedGames = [...games].sort((a, b) => a.gameNumber - b.gameNumber)
  const resolvedGames = sortedGames.map((game) => {
    if (game.winnerId) {
      if (game.winnerId !== participantAId && game.winnerId !== participantBId) {
        throw new Error(`Pemenang game ${game.gameNumber} tidak valid.`)
      }
      const aWon = game.winnerId === participantAId
      if (aWon) {
        winsA += 1
      } else {
        winsB += 1
      }
      return {
        ...game,
        scoreA: game.scoreA ?? (aWon ? 1 : 0),
        scoreB: game.scoreB ?? (aWon ? 0 : 1),
        winnerId: game.winnerId,
      }
    }

    const hasA = game.scoreA !== null
    const hasB = game.scoreB !== null
    if (!hasA && !hasB) {
      return { ...game, winnerId: null }
    }
    if (!hasA || !hasB || !Number.isFinite(game.scoreA) || !Number.isFinite(game.scoreB)) {
      throw new Error(`Skor game ${game.gameNumber} belum lengkap.`)
    }
    if ((game.scoreA as number) < 0 || (game.scoreB as number) < 0) {
      throw new Error(`Skor game ${game.gameNumber} tidak boleh negatif.`)
    }
    if (game.scoreA === game.scoreB) {
      throw new Error(`Skor game ${game.gameNumber} tidak boleh seri.`)
    }

    const aWon = (game.scoreA as number) > (game.scoreB as number)
    if (aWon) {
      winsA += 1
    } else {
      winsB += 1
    }

    return {
      ...game,
      winnerId: aWon ? participantAId : participantBId,
    }
  })

  let winnerId: string | null = null
  let loserId: string | null = null
  if (winsA >= winsNeeded && winsA > winsB) {
    winnerId = participantAId
    loserId = participantBId
  } else if (winsB >= winsNeeded && winsB > winsA) {
    winnerId = participantBId
    loserId = participantAId
  }

  return {
    winsA,
    winsB,
    winsNeeded,
    winnerId,
    loserId,
    isComplete: winnerId !== null,
    games: resolvedGames,
  }
}

function getNextSlot(match: Match): MatchSlot {
  return match.nextMatchSlot ?? (match.position % 2 === 1 ? 'A' : 'B')
}

function getLoserNextSlot(match: Match): MatchSlot {
  return match.loserNextMatchSlot ?? (match.position % 2 === 1 ? 'A' : 'B')
}

function clearDownstreamParticipant(
  matchMap: Map<string, Match>,
  targetMatchId: string,
  slot: MatchSlot,
  newParticipantId: string | null,
): void {
  const target = matchMap.get(targetMatchId)
  if (!target) return

  const previousId = slot === 'A' ? target.participantAId : target.participantBId
  if (previousId === newParticipantId) return

  const updated: Match = {
    ...target,
    participantAId: slot === 'A' ? newParticipantId : target.participantAId,
    participantBId: slot === 'B' ? newParticipantId : target.participantBId,
    scoreA: null,
    scoreB: null,
    winnerId: null,
  }
  matchMap.set(targetMatchId, updated)

  if (target.winnerId) {
    if (target.nextMatchId) {
      clearDownstreamParticipant(matchMap, target.nextMatchId, getNextSlot(target), null)
    }
    if (target.loserNextMatchId) {
      clearDownstreamParticipant(
        matchMap,
        target.loserNextMatchId,
        getLoserNextSlot(target),
        null,
      )
    }
  }
}

export function advanceMatch(
  matches: Match[],
  matchId: string,
  result: {
    scoreA: number | null
    scoreB: number | null
    winnerId: string | null
    bestOf?: BestOfValue | null
    scheduledAt?: string | null
    metadata?: Record<string, unknown>
  },
): Match[] {
  const matchMap = new Map(matches.map((m) => [m.id, { ...m }]))
  const current = matchMap.get(matchId)
  if (!current) {
    throw new Error('Match tidak ditemukan.')
  }

  const loserId =
    result.winnerId && current.participantAId && current.participantBId
      ? result.winnerId === current.participantAId
        ? current.participantBId
        : current.participantAId
      : null

  matchMap.set(matchId, {
    ...current,
    scoreA: result.scoreA,
    scoreB: result.scoreB,
    winnerId: result.winnerId,
    bestOf: result.bestOf !== undefined ? result.bestOf : current.bestOf,
    scheduledAt: result.scheduledAt !== undefined ? result.scheduledAt : current.scheduledAt,
    metadata: result.metadata !== undefined ? result.metadata : current.metadata,
  })

  if (current.nextMatchId) {
    clearDownstreamParticipant(
      matchMap,
      current.nextMatchId,
      getNextSlot(current),
      result.winnerId,
    )
  }

  if (current.loserNextMatchId) {
    clearDownstreamParticipant(
      matchMap,
      current.loserNextMatchId,
      getLoserNextSlot(current),
      loserId,
    )
  }

  return matches.map((m) => matchMap.get(m.id)!)
}

export function getStandings(matches: Match[]): TournamentStandings {
  const grandFinal = matches.find((m) => m.bracketSection === 'grand-final')
  if (grandFinal) {
    let firstPlaceId: string | null = null
    let secondPlaceId: string | null = null
    let thirdPlaceId: string | null = null

    if (grandFinal.winnerId) {
      firstPlaceId = grandFinal.winnerId
      if (grandFinal.participantAId && grandFinal.participantBId) {
        secondPlaceId =
          grandFinal.winnerId === grandFinal.participantAId
            ? grandFinal.participantBId
            : grandFinal.participantAId
      }
    }

    const lbFinal = matches.find(
      (m) => m.bracketSection === 'lower' && m.nextMatchId === grandFinal.id,
    )
    if (lbFinal?.winnerId && lbFinal.participantAId && lbFinal.participantBId) {
      thirdPlaceId =
        lbFinal.winnerId === lbFinal.participantAId
          ? lbFinal.participantBId
          : lbFinal.participantAId
    }

    return { firstPlaceId, secondPlaceId, thirdPlaceId }
  }

  const finalMatch = matches.find((m) => !m.isThirdPlace && m.nextMatchId === null)
  const thirdPlaceMatch = matches.find((m) => m.isThirdPlace)

  let firstPlaceId: string | null = null
  let secondPlaceId: string | null = null
  let thirdPlaceId: string | null = null

  if (finalMatch?.winnerId) {
    firstPlaceId = finalMatch.winnerId
    if (finalMatch.participantAId && finalMatch.participantBId) {
      secondPlaceId =
        finalMatch.winnerId === finalMatch.participantAId
          ? finalMatch.participantBId
          : finalMatch.participantAId
    }
  }

  if (thirdPlaceMatch?.winnerId) {
    thirdPlaceId = thirdPlaceMatch.winnerId
  }

  return {
    firstPlaceId,
    secondPlaceId,
    thirdPlaceId,
  }
}

export function isTournamentComplete(matches: Match[]): boolean {
  const grandFinal = matches.find((m) => m.bracketSection === 'grand-final')
  if (grandFinal) {
    return Boolean(grandFinal.winnerId)
  }

  const finalMatch = matches.find((m) => !m.isThirdPlace && m.nextMatchId === null)
  if (!finalMatch || !finalMatch.winnerId) return false

  const thirdPlaceMatch = matches.find((m) => m.isThirdPlace)
  if (thirdPlaceMatch && !thirdPlaceMatch.winnerId) return false

  return true
}

export function getRoundLabel(
  round: number,
  totalRounds: number,
  section: 'single' | 'upper' | 'lower' = 'single',
): string {
  const remaining = totalRounds - round
  if (section === 'upper') {
    if (remaining === 0) return 'Upper Bracket Final'
    if (remaining === 1) return 'Upper Semifinal'
    if (remaining === 2) return 'Upper Quarterfinal'
    return `Upper Ronde ${round}`
  }
  if (section === 'lower') {
    if (remaining === 0) return 'Lower Bracket Final'
    if (remaining === 1) return 'Lower Semifinal'
    return `Lower Ronde ${round}`
  }

  if (remaining === 0) return 'Final'
  if (remaining === 1) return 'Semifinal'
  if (remaining === 2) return 'Perempat Final'
  if (remaining === 3) return 'Babak 16 Besar'
  if (remaining === 4) return 'Babak 32 Besar'
  if (remaining === 5) return 'Babak 64 Besar'
  return `Ronde ${round}`
}

export function getMatchGamesForMatch(matchGames: MatchGame[], matchId: string): MatchGame[] {
  return matchGames
    .filter((game) => game.matchId === matchId)
    .sort((a, b) => a.gameNumber - b.gameNumber)
}

export interface PlacementEntry {
  rankStart: number
  rankEnd: number
  rankLabel: string
  participantId: string | null
  roundLabel: string
}

export function getFullPlacements(
  matches: Match[],
  participantsCount: number,
): PlacementEntry[] {
  const entries: PlacementEntry[] = []
  const placedIds = new Set<string>()

  const pushEntry = (
    rankStart: number,
    rankEnd: number,
    participantId: string | null,
    roundLabel: string,
  ) => {
    if (participantId) {
      if (placedIds.has(participantId)) return
      placedIds.add(participantId)
    }
    const clampedEnd = Math.max(rankStart, Math.min(rankEnd, participantsCount))
    entries.push({
      rankStart,
      rankEnd: clampedEnd,
      rankLabel: rankStart === clampedEnd ? `${rankStart}` : `${rankStart}-${clampedEnd}`,
      participantId,
      roundLabel,
    })
  }

  const grandFinal = matches.find((m) => m.bracketSection === 'grand-final')

  if (grandFinal) {
    // Double Elimination placements
    const gfWinner = grandFinal.winnerId
    const gfLoser =
      gfWinner && grandFinal.participantAId && grandFinal.participantBId
        ? gfWinner === grandFinal.participantAId
          ? grandFinal.participantBId
          : grandFinal.participantAId
        : null

    pushEntry(1, 1, gfWinner, 'Grand Final')
    pushEntry(2, 2, gfLoser, 'Grand Final')

    const lowerMatches = matches.filter((m) => m.bracketSection === 'lower')
    const lowerRounds = Array.from(new Set(lowerMatches.map((m) => m.round))).sort((a, b) => b - a)
    const maxLowerRound = lowerRounds[0] ?? 0

    let nextRank = 3
    for (const round of lowerRounds) {
      const roundMatches = lowerMatches
        .filter((m) => m.round === round)
        .sort((a, b) => a.position - b.position)
      const rankStart = nextRank
      const rankEnd = nextRank + roundMatches.length - 1
      const label = getRoundLabel(round, maxLowerRound, 'lower')

      for (const m of roundMatches) {
        const loserId =
          m.winnerId && m.participantAId && m.participantBId
            ? m.winnerId === m.participantAId
              ? m.participantBId
              : m.participantAId
            : null
        pushEntry(rankStart, rankEnd, loserId, label)
      }
      nextRank = rankEnd + 1
    }

    return entries
  }

  // Single Elimination placements
  const mainMatches = matches.filter((m) => !m.isThirdPlace)
  const thirdPlaceMatch = matches.find((m) => m.isThirdPlace)
  const totalRounds = mainMatches.reduce((max, m) => Math.max(max, m.round), 0)
  const finalMatch = mainMatches.find((m) => m.round === totalRounds)

  if (finalMatch) {
    const winner = finalMatch.winnerId
    const runnerUp =
      winner && finalMatch.participantAId && finalMatch.participantBId
        ? winner === finalMatch.participantAId
          ? finalMatch.participantBId
          : finalMatch.participantAId
        : null
    pushEntry(1, 1, winner, 'Final')
    pushEntry(2, 2, runnerUp, 'Final')
  }

  let nextRank = 3

  if (thirdPlaceMatch) {
    const thirdWinner = thirdPlaceMatch.winnerId
    const fourthLoser =
      thirdWinner && thirdPlaceMatch.participantAId && thirdPlaceMatch.participantBId
        ? thirdWinner === thirdPlaceMatch.participantAId
          ? thirdPlaceMatch.participantBId
          : thirdPlaceMatch.participantAId
        : null
    pushEntry(3, 3, thirdWinner, 'Perebutan Juara 3')
    pushEntry(4, 4, fourthLoser, 'Perebutan Juara 3')
    nextRank = 5
  }

  const startRound = thirdPlaceMatch ? totalRounds - 2 : totalRounds - 1
  for (let round = startRound; round >= 1; round -= 1) {
    const roundMatches = mainMatches
      .filter((m) => m.round === round && !(round === 1 && Boolean(m.participantAId) !== Boolean(m.participantBId)))
      .sort((a, b) => a.position - b.position)
    if (roundMatches.length === 0) continue

    const rankStart = nextRank
    const rankEnd = nextRank + roundMatches.length - 1
    const label = getRoundLabel(round, totalRounds, 'single')

    for (const m of roundMatches) {
      const loserId =
        m.winnerId && m.participantAId && m.participantBId
          ? m.winnerId === m.participantAId
            ? m.participantBId
            : m.participantAId
          : null
      pushEntry(rankStart, rankEnd, loserId, label)
    }

    nextRank = rankEnd + 1
  }

  return entries
}
