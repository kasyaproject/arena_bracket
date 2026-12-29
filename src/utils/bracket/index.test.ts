import { describe, expect, it } from 'vitest'
import type { Participant } from '@/types'
import {
  advanceMatch,
  buildSeedOrder,
  generateBracket,
  getRoundLabel,
  getStandings,
  isTournamentComplete,
  resolveBestOfMatch,
  resolveScoreMatch,
  shuffleParticipants,
} from '@/utils/bracket'

function makeParticipants(count: number): Participant[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `p-${index + 1}`,
    tournamentId: 't-1',
    name: `Tim ${index + 1}`,
    seed: index + 1,
  }))
}

function makeIdGenerator() {
  let seq = 0
  return () => {
    seq += 1
    return `m-${seq}`
  }
}

describe('bracket utilities', () => {
  it('builds standard bracket seed order', () => {
    expect(buildSeedOrder(2)).toEqual([1, 2])
    expect(buildSeedOrder(4)).toEqual([1, 4, 2, 3])
    expect(buildSeedOrder(8)).toEqual([1, 8, 4, 5, 2, 7, 3, 6])
  })

  it('shuffles participants and reassigns sequential seeds without mutating input', () => {
    const input = makeParticipants(4)
    const shuffled = shuffleParticipants(input, () => 0)
    expect(shuffled).toHaveLength(4)
    expect(shuffled.map((p) => p.seed)).toEqual([1, 2, 3, 4])
    expect(input.map((p) => p.id)).toEqual(['p-1', 'p-2', 'p-3', 'p-4'])
    expect(new Set(shuffled.map((p) => p.id))).toEqual(new Set(input.map((p) => p.id)))
  })

  it('generates 4-team bracket with 3 matches and optional third-place match', () => {
    const matches = generateBracket({
      tournamentId: 't-1',
      participants: makeParticipants(4),
      hasThirdPlaceMatch: true,
      createId: makeIdGenerator(),
    })

    expect(matches).toHaveLength(4)
    const round1 = matches.filter((m) => m.round === 1)
    const finalMatch = matches.find((m) => m.round === 2 && !m.isThirdPlace)
    const thirdPlace = matches.find((m) => m.isThirdPlace)

    expect(round1).toHaveLength(2)
    expect(round1[0].participantAId).toBe('p-1')
    expect(round1[0].participantBId).toBe('p-4')
    expect(round1[1].participantAId).toBe('p-2')
    expect(round1[1].participantBId).toBe('p-3')
    expect(round1[0].nextMatchId).toBe(finalMatch?.id)
    expect(round1[1].nextMatchId).toBe(finalMatch?.id)
    expect(round1[0].loserNextMatchId).toBe(thirdPlace?.id)
    expect(round1[1].loserNextMatchId).toBe(thirdPlace?.id)
  })

  it('auto-advances round 1 byes when participant count is not a power of 2', () => {
    const matches = generateBracket({
      tournamentId: 't-1',
      participants: makeParticipants(5),
      hasThirdPlaceMatch: false,
      createId: makeIdGenerator(),
    })

    // bracketSize = 8 -> 4 + 2 + 1 = 7 matches
    expect(matches).toHaveLength(7)

    const round1 = matches.filter((m) => m.round === 1)
    const round2 = matches.filter((m) => m.round === 2)

    // Seed order for 8: [1,8, 4,5, 2,7, 3,6]
    // Seeds 1, 2, 3 get byes; 4 vs 5 plays
    expect(round1[0].winnerId).toBe('p-1')
    expect(round1[1].winnerId).toBeNull()
    expect(round1[1].participantAId).toBe('p-4')
    expect(round1[1].participantBId).toBe('p-5')
    expect(round1[2].winnerId).toBe('p-2')
    expect(round1[3].winnerId).toBe('p-3')

    // Round 2 slots already populated for byes
    expect(round2[0].participantAId).toBe('p-1')
    expect(round2[0].participantBId).toBeNull()
    expect(round2[1].participantAId).toBe('p-2')
    expect(round2[1].participantBId).toBe('p-3')
  })

  it('throws on invalid participant counts', () => {
    expect(() =>
      generateBracket({
        tournamentId: 't-1',
        participants: makeParticipants(1),
        hasThirdPlaceMatch: false,
      }),
    ).toThrow()

    expect(() =>
      generateBracket({
        tournamentId: 't-1',
        participants: makeParticipants(65),
        hasThirdPlaceMatch: false,
      }),
    ).toThrow()
  })

  it('resolves single-score match and rejects ties', () => {
    const result = resolveScoreMatch({
      participantAId: 'p-1',
      participantBId: 'p-2',
      scoreA: 3,
      scoreB: 1,
    })
    expect(result.winnerId).toBe('p-1')
    expect(result.loserId).toBe('p-2')

    expect(() =>
      resolveScoreMatch({
        participantAId: 'p-1',
        participantBId: 'p-2',
        scoreA: 2,
        scoreB: 2,
      }),
    ).toThrow()
  })

  it('resolves best-of-3 match progressively and determines winner at 2 wins', () => {
    const partial = resolveBestOfMatch({
      participantAId: 'p-1',
      participantBId: 'p-2',
      bestOf: 3,
      games: [
        { gameNumber: 1, scoreA: 13, scoreB: 8 },
        { gameNumber: 2, scoreA: 10, scoreB: 13 },
        { gameNumber: 3, scoreA: null, scoreB: null },
      ],
    })
    expect(partial.winsA).toBe(1)
    expect(partial.winsB).toBe(1)
    expect(partial.isComplete).toBe(false)
    expect(partial.winnerId).toBeNull()

    const complete = resolveBestOfMatch({
      participantAId: 'p-1',
      participantBId: 'p-2',
      bestOf: 3,
      games: [
        { gameNumber: 1, scoreA: 13, scoreB: 8 },
        { gameNumber: 2, scoreA: 10, scoreB: 13 },
        { gameNumber: 3, scoreA: 13, scoreB: 11 },
      ],
    })
    expect(complete.winsA).toBe(2)
    expect(complete.winsB).toBe(1)
    expect(complete.isComplete).toBe(true)
    expect(complete.winnerId).toBe('p-1')
    expect(complete.loserId).toBe('p-2')

    const byWinnerPick = resolveBestOfMatch({
      participantAId: 'p-1',
      participantBId: 'p-2',
      bestOf: 3,
      games: [
        { gameNumber: 1, scoreA: null, scoreB: null, winnerId: 'p-2' },
        { gameNumber: 2, scoreA: null, scoreB: null, winnerId: 'p-2' },
        { gameNumber: 3, scoreA: null, scoreB: null, winnerId: null },
      ],
    })
    expect(byWinnerPick.winsA).toBe(0)
    expect(byWinnerPick.winsB).toBe(2)
    expect(byWinnerPick.isComplete).toBe(true)
    expect(byWinnerPick.winnerId).toBe('p-2')
  })

  it('advances winners and losers through semifinals, final, and third-place match', () => {
    let matches = generateBracket({
      tournamentId: 't-1',
      participants: makeParticipants(4),
      hasThirdPlaceMatch: true,
      createId: makeIdGenerator(),
    })

    const semi1 = matches.find((m) => m.round === 1 && m.position === 1)!
    const semi2 = matches.find((m) => m.round === 1 && m.position === 2)!

    // Semi 1: p-1 beats p-4
    matches = advanceMatch(matches, semi1.id, { scoreA: 2, scoreB: 0, winnerId: 'p-1' })
    // Semi 2: p-3 beats p-2
    matches = advanceMatch(matches, semi2.id, { scoreA: 1, scoreB: 2, winnerId: 'p-3' })

    const finalMatch = matches.find((m) => m.round === 2 && !m.isThirdPlace)!
    const thirdPlace = matches.find((m) => m.isThirdPlace)!

    expect(finalMatch.participantAId).toBe('p-1')
    expect(finalMatch.participantBId).toBe('p-3')
    expect(thirdPlace.participantAId).toBe('p-4')
    expect(thirdPlace.participantBId).toBe('p-2')
    expect(isTournamentComplete(matches)).toBe(false)

    // Final: p-3 beats p-1
    matches = advanceMatch(matches, finalMatch.id, { scoreA: 0, scoreB: 2, winnerId: 'p-3' })
    expect(isTournamentComplete(matches)).toBe(false)

    // Third place: p-4 beats p-2
    matches = advanceMatch(matches, thirdPlace.id, { scoreA: 2, scoreB: 1, winnerId: 'p-4' })
    expect(isTournamentComplete(matches)).toBe(true)

    expect(getStandings(matches)).toEqual({
      firstPlaceId: 'p-3',
      secondPlaceId: 'p-1',
      thirdPlaceId: 'p-4',
    })
  })

  it('resets downstream match if earlier match winner is changed', () => {
    let matches = generateBracket({
      tournamentId: 't-1',
      participants: makeParticipants(4),
      hasThirdPlaceMatch: false,
      createId: makeIdGenerator(),
    })

    const semi1 = matches.find((m) => m.round === 1 && m.position === 1)!
    const semi2 = matches.find((m) => m.round === 1 && m.position === 2)!
    const finalId = semi1.nextMatchId!

    matches = advanceMatch(matches, semi1.id, { scoreA: 2, scoreB: 0, winnerId: 'p-1' })
    matches = advanceMatch(matches, semi2.id, { scoreA: 2, scoreB: 0, winnerId: 'p-2' })
    matches = advanceMatch(matches, finalId, { scoreA: 2, scoreB: 1, winnerId: 'p-1' })

    // Change semi1 winner from p-1 to p-4
    matches = advanceMatch(matches, semi1.id, { scoreA: 0, scoreB: 2, winnerId: 'p-4' })

    const updatedFinal = matches.find((m) => m.id === finalId)!
    expect(updatedFinal.participantAId).toBe('p-4')
    expect(updatedFinal.participantBId).toBe('p-2')
    expect(updatedFinal.winnerId).toBeNull()
    expect(updatedFinal.scoreA).toBeNull()
    expect(updatedFinal.scoreB).toBeNull()
  })

  it('returns Indonesian round labels', () => {
    expect(getRoundLabel(3, 3)).toBe('Final')
    expect(getRoundLabel(2, 3)).toBe('Semifinal')
    expect(getRoundLabel(1, 3)).toBe('Perempat Final')
    expect(getRoundLabel(1, 4)).toBe('Babak 16 Besar')
  })

  it('assigns different Best-of per round (early, semifinal, final, third place)', () => {
    const matches = generateBracket({
      tournamentId: 't-1',
      participants: makeParticipants(8),
      hasThirdPlaceMatch: true,
      defaultBestOf: 1,
      roundBestOf: {
        semifinal: 3,
        final: 5,
        thirdPlace: 3,
      },
      createId: makeIdGenerator(),
    })

    const quarterfinals = matches.filter((m) => m.round === 1)
    const semifinals = matches.filter((m) => m.round === 2)
    const finalMatch = matches.find((m) => m.round === 3 && !m.isThirdPlace)!
    const thirdPlace = matches.find((m) => m.isThirdPlace)!

    expect(quarterfinals.every((m) => m.bestOf === 1)).toBe(true)
    expect(semifinals.every((m) => m.bestOf === 3)).toBe(true)
    expect(finalMatch.bestOf).toBe(5)
    expect(thirdPlace.bestOf).toBe(3)
  })

  it('generates 4-team double elimination bracket and advances through upper, lower, and grand final', () => {
    let matches = generateBracket({
      tournamentId: 't-de',
      participants: makeParticipants(4),
      format: 'double-elimination',
      hasThirdPlaceMatch: false,
      createId: makeIdGenerator(),
    })

    const upper = matches.filter((m) => m.bracketSection === 'upper')
    const lower = matches.filter((m) => m.bracketSection === 'lower')
    const grandFinal = matches.find((m) => m.bracketSection === 'grand-final')!

    // 4 teams DE: UB (2 + 1) + LB (1 + 1) + GF (1) = 6 matches
    expect(upper).toHaveLength(3)
    expect(lower).toHaveLength(2)
    expect(grandFinal).toBeDefined()

    const ub1 = upper.find((m) => m.round === 1 && m.position === 1)!
    const ub2 = upper.find((m) => m.round === 1 && m.position === 2)!
    const ubFinal = upper.find((m) => m.round === 2)!
    const lb1 = lower.find((m) => m.round === 1)!
    const lbFinal = lower.find((m) => m.round === 2)!

    // UB R1: p-1 beats p-4, p-2 beats p-3
    matches = advanceMatch(matches, ub1.id, { scoreA: 2, scoreB: 0, winnerId: 'p-1' })
    matches = advanceMatch(matches, ub2.id, { scoreA: 2, scoreB: 1, winnerId: 'p-2' })

    // Losers p-4 and p-3 drop to LB R1
    const lb1After = matches.find((m) => m.id === lb1.id)!
    expect(lb1After.participantAId).toBe('p-4')
    expect(lb1After.participantBId).toBe('p-3')

    // UB Final: p-1 beats p-2 -> p-1 to GF slot A, p-2 drops to LB Final slot A
    matches = advanceMatch(matches, ubFinal.id, { scoreA: 2, scoreB: 1, winnerId: 'p-1' })
    // LB R1: p-3 beats p-4 -> p-3 to LB Final slot B
    matches = advanceMatch(matches, lb1.id, { scoreA: 0, scoreB: 2, winnerId: 'p-3' })

    const lbFinalAfter = matches.find((m) => m.id === lbFinal.id)!
    expect(lbFinalAfter.participantAId).toBe('p-2')
    expect(lbFinalAfter.participantBId).toBe('p-3')

    // LB Final: p-3 beats p-2 -> p-3 to GF slot B, p-2 finishes 3rd
    matches = advanceMatch(matches, lbFinal.id, { scoreA: 1, scoreB: 2, winnerId: 'p-3' })
    expect(isTournamentComplete(matches)).toBe(false)

    // Grand Final: p-3 beats p-1 from lower bracket!
    matches = advanceMatch(matches, grandFinal.id, { scoreA: 2, scoreB: 3, winnerId: 'p-3' })
    expect(isTournamentComplete(matches)).toBe(true)
    expect(getStandings(matches)).toEqual({
      firstPlaceId: 'p-3',
      secondPlaceId: 'p-1',
      thirdPlaceId: 'p-2',
    })
  })

  it('prunes empty lower bracket BYE matches for 5-team double elimination', () => {
    const matches = generateBracket({
      tournamentId: 't-de-5',
      participants: makeParticipants(5),
      format: 'double-elimination',
      hasThirdPlaceMatch: false,
      createId: makeIdGenerator(),
    })

    const lower = matches.filter((m) => m.bracketSection === 'lower')
    const grandFinal = matches.find((m) => m.bracketSection === 'grand-final')!

    // For 5 teams: LB should have no dead/unplayable matches, and LB Final links to Grand Final
    expect(lower.length).toBeGreaterThanOrEqual(2)
    expect(lower.some((m) => m.nextMatchId === grandFinal.id && m.nextMatchSlot === 'B')).toBe(
      true,
    )
  })
})
