import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import type { BestOfValue, Match, MatchGame, ScoreFormat } from '@/types'
import { resolveBestOfMatch, resolveScoreMatch } from '@/utils/bracket'
import { normalizeScheduleIso } from '@/utils/format-date'
import type { GameWinnerDraft, ScoreInputSubmitPayload } from './types'

function parseScore(raw: string): number | null {
  const trimmed = raw.trim()
  if (trimmed === '') return null
  const value = Number(trimmed)
  if (!Number.isInteger(value) || value < 0) return Number.NaN
  return value
}

function buildGamesForBestOf(
  bestOf: BestOfValue,
  source: Array<{ gameNumber: number; winnerId: string | null }>,
): GameWinnerDraft[] {
  const byNum = new Map(source.map((g) => [g.gameNumber, g.winnerId]))
  return Array.from({ length: bestOf }, (_, index) => {
    const gameNumber = index + 1
    return {
      gameNumber,
      winnerId: byNum.get(gameNumber) ?? null,
    }
  })
}

export function useScoreInput(params: {
  match: Match
  existingGames: MatchGame[]
  scoreFormat: ScoreFormat
  bestOf: BestOfValue | null
  onSubmit: (payload: ScoreInputSubmitPayload) => Promise<void>
}) {
  const { match, existingGames, scoreFormat, bestOf, onSubmit } = params
  const initialBestOf: BestOfValue = match.bestOf ?? bestOf ?? 3

  const [matchBestOf, setMatchBestOf] = useState<BestOfValue>(initialBestOf)
  const [scheduledAtInput, setScheduledAtInput] = useState(match.scheduledAt ?? '')
  const [scoreA, setScoreA] = useState(() =>
    match.scoreA !== null ? String(match.scoreA) : '',
  )
  const [scoreB, setScoreB] = useState(() =>
    match.scoreB !== null ? String(match.scoreB) : '',
  )
  const [games, setGames] = useState<GameWinnerDraft[]>(() =>
    buildGamesForBestOf(initialBestOf, existingGames),
  )
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const winsNeeded = Math.ceil(matchBestOf / 2)

  const seriesSummary = useMemo(() => {
    let winsA = 0
    let winsB = 0
    for (const game of games) {
      if (game.winnerId && game.winnerId === match.participantAId) {
        winsA += 1
      } else if (game.winnerId && game.winnerId === match.participantBId) {
        winsB += 1
      }
    }
    const seriesWinnerId =
      winsA >= winsNeeded && winsA > winsB
        ? match.participantAId
        : winsB >= winsNeeded && winsB > winsA
          ? match.participantBId
          : null

    return { winsA, winsB, winsNeeded, seriesWinnerId }
  }, [games, match.participantAId, match.participantBId, winsNeeded])

  function handleChangeMatchBestOf(nextBestOf: BestOfValue) {
    setMatchBestOf(nextBestOf)
    setGames((prev) => buildGamesForBestOf(nextBestOf, prev))
    setErrorMessage(null)
  }

  function handleSelectGameWinner(gameNumber: number, selectedId: string) {
    setErrorMessage(null)
    setGames((prev) =>
      prev.map((item) => {
        if (item.gameNumber !== gameNumber) return item
        return {
          ...item,
          winnerId: item.winnerId === selectedId ? null : selectedId,
        }
      }),
    )
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setErrorMessage(null)

    try {
      const scheduledAt = normalizeScheduleIso(scheduledAtInput)

      if (scoreFormat === 'score') {
        const parsedA = parseScore(scoreA)
        const parsedB = parseScore(scoreB)
        if (parsedA === null && parsedB === null) {
          await onSubmit({
            scoreA: null,
            scoreB: null,
            winnerId: null,
            scheduledAt,
          })
          return
        }
        const resolved = resolveScoreMatch({
          participantAId: match.participantAId,
          participantBId: match.participantBId,
          scoreA: parsedA,
          scoreB: parsedB,
        })
        await onSubmit({
          scoreA: resolved.scoreA,
          scoreB: resolved.scoreB,
          winnerId: resolved.winnerId,
          scheduledAt,
        })
      } else {
        const resolved = resolveBestOfMatch({
          participantAId: match.participantAId,
          participantBId: match.participantBId,
          bestOf: matchBestOf,
          games: games.map((g) => ({
            gameNumber: g.gameNumber,
            scoreA: null,
            scoreB: null,
            winnerId: g.winnerId,
          })),
        })
        await onSubmit({
          scoreA: resolved.winsA,
          scoreB: resolved.winsB,
          winnerId: resolved.winnerId,
          bestOf: matchBestOf,
          scheduledAt,
          games: resolved.games,
        })
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Skor tidak valid.')
    }
  }

  return {
    matchBestOf,
    scheduledAtInput,
    setScheduledAtInput,
    scoreA,
    setScoreA,
    scoreB,
    setScoreB,
    games,
    seriesSummary,
    errorMessage,
    handleChangeMatchBestOf,
    handleSelectGameWinner,
    handleSubmit,
  }
}
