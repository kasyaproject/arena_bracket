import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import type { ScoreInputSubmitPayload } from '@/components/score-input/types'
import { getBilliardMatchMetadata } from '@/lib/game-profiles'
import type { BilliardRackLog, BilliardTournamentMetadata } from '@/lib/game-profiles'
import type { Match } from '@/types'

export type BallDropZone = 'table' | 'A' | 'B'

export interface DraggingBallState {
  ballKey: string
  from: BallDropZone
  index?: number
}

function createEmptyRack(rackNumber: number): BilliardRackLog {
  return {
    rackNumber,
    winnerSide: null,
    pottedByA: [],
    pottedByB: [],
  }
}

function buildRackList(
  raceTo: number,
  existing: BilliardRackLog[],
  initialScoreA: number,
  initialScoreB: number,
): BilliardRackLog[] {
  const maxRacks = Math.max(1, raceTo * 2 - 1)
  const byNumber = new Map(existing.map((r) => [r.rackNumber, { ...r }]))
  const list = Array.from({ length: maxRacks }, (_, idx) => {
    const rackNumber = idx + 1
    return byNumber.get(rackNumber) ?? createEmptyRack(rackNumber)
  })

  // Backfill missing winnerSide for legacy matches saved before per-rack winner tracking
  let missingA = Math.max(0, initialScoreA - list.filter((r) => r.winnerSide === 'A').length)
  let missingB = Math.max(0, initialScoreB - list.filter((r) => r.winnerSide === 'B').length)

  for (const rack of list) {
    if (rack.winnerSide !== null) continue
    if (missingA > 0) {
      rack.winnerSide = 'A'
      missingA -= 1
    } else if (missingB > 0) {
      rack.winnerSide = 'B'
      missingB -= 1
    }
  }

  return list
}

export function useBilliardScoreForm(params: {
  match: Match
  tournamentDefaults: Required<BilliardTournamentMetadata>
  onSubmit: (payload: ScoreInputSubmitPayload) => Promise<void>
}) {
  const { match, tournamentDefaults, onSubmit } = params
  const initialMeta = getBilliardMatchMetadata(match.metadata, tournamentDefaults)
  const discipline = tournamentDefaults.discipline
  const raceTo = tournamentDefaults.defaultRaceTo

  const [tableNumber, setTableNumber] = useState<string>(initialMeta.tableNumber)
  const [racks, setRacks] = useState<BilliardRackLog[]>(() =>
    buildRackList(raceTo, initialMeta.racks, match.scoreA ?? 0, match.scoreB ?? 0),
  )
  const [selectedRackNumber, setSelectedRackNumber] = useState<number | null>(null)
  const [draggingBall, setDraggingBall] = useState<DraggingBallState | null>(null)
  const [dragOverZone, setDragOverZone] = useState<BallDropZone | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const scoreA = useMemo(
    () => Math.min(raceTo, racks.filter((r) => r.winnerSide === 'A').length),
    [racks, raceTo],
  )
  const scoreB = useMemo(
    () => Math.min(raceTo, racks.filter((r) => r.winnerSide === 'B').length),
    [racks, raceTo],
  )

  const activeRack = useMemo(
    () =>
      selectedRackNumber !== null
        ? (racks.find((r) => r.rackNumber === selectedRackNumber) ?? null)
        : null,
    [racks, selectedRackNumber],
  )

  const winnerId =
    scoreA >= raceTo && scoreA > scoreB
      ? match.participantAId
      : scoreB >= raceTo && scoreB > scoreA
        ? match.participantBId
        : null

  const unlockedRackNumbers = useMemo(() => {
    const unlocked = new Set<number>()
    let winsA = 0
    let winsB = 0

    for (const rack of racks) {
      const hasData =
        rack.winnerSide !== null ||
        rack.pottedByA.length > 0 ||
        rack.pottedByB.length > 0

      if (rack.rackNumber === 1) {
        unlocked.add(1)
      } else {
        const prevRack = racks[rack.rackNumber - 2]
        const matchAlreadyDecided = winsA >= raceTo || winsB >= raceTo
        const prevCompleted = prevRack?.winnerSide !== null

        if (hasData || (!matchAlreadyDecided && prevCompleted)) {
          unlocked.add(rack.rackNumber)
        }
      }

      if (rack.winnerSide === 'A') winsA += 1
      if (rack.winnerSide === 'B') winsB += 1
    }

    return unlocked
  }, [racks, raceTo])

  const recordedRacks = useMemo(
    () =>
      racks.filter(
        (r) => r.winnerSide !== null || r.pottedByA.length > 0 || r.pottedByB.length > 0,
      ),
    [racks],
  )

  function handleSelectRack(rackNumber: number) {
    if (!unlockedRackNumbers.has(rackNumber)) return
    setSelectedRackNumber((prev) => (prev === rackNumber ? null : rackNumber))
  }

  function movePoolBallToZone(ballKey: string, targetZone: BallDropZone) {
    if (!activeRack) return
    setRacks((prev) =>
      prev.map((rack) => {
        if (rack.rackNumber !== activeRack.rackNumber) return rack

        const nextA = rack.pottedByA.filter((b) => b !== ballKey)
        const nextB = rack.pottedByB.filter((b) => b !== ballKey)

        if (targetZone === 'A') {
          nextA.push(ballKey)
          nextA.sort((x, y) => Number(x) - Number(y))
        } else if (targetZone === 'B') {
          nextB.push(ballKey)
          nextB.sort((x, y) => Number(x) - Number(y))
        }

        return {
          ...rack,
          pottedByA: nextA,
          pottedByB: nextB,
        }
      }),
    )
  }

  function handleRemoveSnookerBall(side: 'A' | 'B', index: number) {
    if (!activeRack) return
    setRacks((prev) =>
      prev.map((rack) => {
        if (rack.rackNumber !== activeRack.rackNumber) return rack
        if (side === 'A') {
          return { ...rack, pottedByA: rack.pottedByA.filter((_, i) => i !== index) }
        }
        return { ...rack, pottedByB: rack.pottedByB.filter((_, i) => i !== index) }
      }),
    )
  }

  function handleDropOnZone(targetZone: BallDropZone) {
    if (!draggingBall || !activeRack) {
      setDragOverZone(null)
      return
    }

    const { ballKey, from, index } = draggingBall
    const isSnooker = discipline === 'Snooker'

    if (isSnooker) {
      if (targetZone === 'table') {
        if ((from === 'A' || from === 'B') && index !== undefined) {
          handleRemoveSnookerBall(from, index)
        }
      } else if (from === 'table') {
        setRacks((prev) =>
          prev.map((rack) => {
            if (rack.rackNumber !== activeRack.rackNumber) return rack
            if (targetZone === 'A') {
              return { ...rack, pottedByA: [...rack.pottedByA, ballKey] }
            }
            return { ...rack, pottedByB: [...rack.pottedByB, ballKey] }
          }),
        )
      } else if (from !== targetZone && index !== undefined) {
        setRacks((prev) =>
          prev.map((rack) => {
            if (rack.rackNumber !== activeRack.rackNumber) return rack
            const nextA =
              from === 'A'
                ? rack.pottedByA.filter((_, i) => i !== index)
                : [...rack.pottedByA, ballKey]
            const nextB =
              from === 'B'
                ? rack.pottedByB.filter((_, i) => i !== index)
                : [...rack.pottedByB, ballKey]
            return { ...rack, pottedByA: nextA, pottedByB: nextB }
          }),
        )
      }
    } else {
      movePoolBallToZone(ballKey, targetZone)
    }

    setDraggingBall(null)
    setDragOverZone(null)
  }

  function handleDragEnd() {
    setDraggingBall(null)
    setDragOverZone(null)
  }

  function handleSetRackWinner(side: 'A' | 'B') {
    if (!activeRack) return
    setRacks((prev) =>
      prev.map((rack) => {
        if (rack.rackNumber !== activeRack.rackNumber) return rack
        return {
          ...rack,
          winnerSide: rack.winnerSide === side ? null : side,
        }
      }),
    )
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setErrorMessage(null)

    const cleanedRacks = racks.filter(
      (rack) =>
        rack.winnerSide !== null ||
        rack.pottedByA.length > 0 ||
        rack.pottedByB.length > 0,
    )

    try {
      await onSubmit({
        scoreA,
        scoreB,
        winnerId,
        metadata: {
          ...match.metadata,
          raceTo,
          discipline,
          tableNumber: tableNumber.trim(),
          note: '',
          racks: cleanedRacks,
        },
      })
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Gagal menyimpan skor rack.')
    }
  }

  return {
    raceTo,
    discipline,
    tableNumber,
    setTableNumber,
    scoreA,
    scoreB,
    winnerId,
    racks,
    recordedRacks,
    activeRack,
    selectedRackNumber,
    unlockedRackNumbers,
    setDraggingBall,
    dragOverZone,
    setDragOverZone,
    errorMessage,
    handleSelectRack,
    movePoolBallToZone,
    handleRemoveSnookerBall,
    handleDropOnZone,
    handleDragEnd,
    handleSetRackWinner,
    handleSubmit,
  }
}
