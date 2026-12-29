import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { FormEvent, PointerEvent as ReactPointerEvent } from 'react'
import type { ScoreInputSubmitPayload } from '@/components/score-input/types'
import { getBilliardMatchMetadata } from '@/lib/game-profiles'
import type { BilliardRackLog, BilliardTournamentMetadata } from '@/lib/game-profiles'
import type { Match } from '@/types'
import { normalizeScheduleIso } from '@/utils/format-date'

export type BallDropZone = 'table' | 'A' | 'B'

export interface DraggingBallState {
  ballKey: string
  from: BallDropZone
  index?: number
}

export interface TouchBallGhost {
  ballKey: string
  x: number
  y: number
  rotation: number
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
  const [scheduledAtInput, setScheduledAtInput] = useState<string>(match.scheduledAt ?? '')
  const [racks, setRacks] = useState<BilliardRackLog[]>(() =>
    buildRackList(raceTo, initialMeta.racks, match.scoreA ?? 0, match.scoreB ?? 0),
  )
  const [selectedRackNumber, setSelectedRackNumber] = useState<number | null>(null)
  const [tapTargetSide, setTapTargetSide] = useState<'A' | 'B'>('A')
  const [draggingBall, setDraggingBall] = useState<DraggingBallState | null>(null)
  const [dragOverZone, setDragOverZone] = useState<BallDropZone | null>(null)
  const [touchGhost, setTouchGhost] = useState<TouchBallGhost | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const suppressNextClickRef = useRef(false)
  const ballNodeMapRef = useRef<Map<string, HTMLElement>>(new Map())
  const pendingFlipRef = useRef<{
    byId: Map<string, DOMRect>
    byKey: Map<string, DOMRect>
    movedBallKey?: string
    dropPoint?: { x: number; y: number }
  } | null>(null)
  const touchSessionRef = useRef<{
    ball: DraggingBallState
    startX: number
    startY: number
    lastX: number
    rotation: number
    moved: boolean
    currentZone: BallDropZone | null
  } | null>(null)

  const registerBallNode = useCallback((token: string, node: HTMLElement | null) => {
    if (node) {
      ballNodeMapRef.current.set(token, node)
    } else {
      ballNodeMapRef.current.delete(token)
    }
  }, [])

  const captureBallPositions = useCallback(
    (movedBallKey?: string, dropPoint?: { x: number; y: number }) => {
      const byId = new Map<string, DOMRect>()
      const byKey = new Map<string, DOMRect>()

      for (const [token, el] of ballNodeMapRef.current.entries()) {
        if (!el.isConnected) continue
        const rect = el.getBoundingClientRect()
        if (rect.width === 0 && rect.height === 0) continue
        byId.set(token, rect)
        const parts = token.split(':')
        const key = parts[1]
        if (key && !byKey.has(key)) {
          byKey.set(key, rect)
        }
      }

      pendingFlipRef.current = { byId, byKey, movedBallKey, dropPoint }
    },
    [],
  )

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

  const movePoolBallToZone = useCallback(
    (ballKey: string, targetZone: BallDropZone) => {
      if (selectedRackNumber === null) return
      setRacks((prev) =>
        prev.map((rack) => {
          if (rack.rackNumber !== selectedRackNumber) return rack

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
    },
    [selectedRackNumber],
  )

  const handleRemoveSnookerBall = useCallback(
    (side: 'A' | 'B', index: number) => {
      if (selectedRackNumber === null) return
      setRacks((prev) =>
        prev.map((rack) => {
          if (rack.rackNumber !== selectedRackNumber) return rack
          if (side === 'A') {
            return { ...rack, pottedByA: rack.pottedByA.filter((_, i) => i !== index) }
          }
          return { ...rack, pottedByB: rack.pottedByB.filter((_, i) => i !== index) }
        }),
      )
    },
    [selectedRackNumber],
  )

  useLayoutEffect(() => {
    const snapshot = pendingFlipRef.current
    if (!snapshot) return
    pendingFlipRef.current = null

    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return
    }

    for (const [token, el] of ballNodeMapRef.current.entries()) {
      if (!el.isConnected || typeof el.animate !== 'function') continue
      const nextRect = el.getBoundingClientRect()
      if (nextRect.width === 0 && nextRect.height === 0) continue

      const prevRect = snapshot.byId.get(token)
      const parts = token.split(':')
      const ballKey = parts[1]

      if (prevRect) {
        // Ball stayed in same zone: smoothly roll sideways into its shifted slot
        const dx = prevRect.left - nextRect.left
        const dy = prevRect.top - nextRect.top
        if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
          const rollDeg = Math.max(-180, Math.min(180, (-dx / 34) * 90))
          el.animate(
            [
              { transform: `translate3d(${dx}px, ${dy}px, 0) rotate(${rollDeg}deg)` },
              { transform: 'translate3d(0, 0, 0) rotate(0deg)' },
            ],
            {
              duration: 320,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            },
          )
        }
      } else if (ballKey && ballKey === snapshot.movedBallKey) {
        // Ball transferred to a new zone: glide & roll from its previous spot (or finger drop point)
        let startX: number | null = null
        let startY: number | null = null

        if (snapshot.dropPoint) {
          startX = snapshot.dropPoint.x - (nextRect.left + nextRect.width / 2)
          startY = snapshot.dropPoint.y - (nextRect.top + nextRect.height / 2)
        } else {
          const sourceRect = snapshot.byKey.get(ballKey)
          if (sourceRect) {
            startX = sourceRect.left - nextRect.left
            startY = sourceRect.top - nextRect.top
          }
        }

        if (startX !== null && startY !== null) {
          const spinDeg = startX >= 0 ? -360 : 360
          el.animate(
            [
              {
                transform: `translate3d(${startX}px, ${startY}px, 0) rotate(${spinDeg}deg) scale(1.16)`,
              },
              {
                transform: 'translate3d(0, 0, 0) rotate(0deg) scale(1)',
              },
            ],
            {
              duration: 380,
              easing: 'cubic-bezier(0.18, 0.9, 0.25, 1)',
            },
          )
        }
      }
    }
  }, [activeRack?.pottedByA, activeRack?.pottedByB, selectedRackNumber])

  const applyBallDrop = useCallback(
    (
      ball: DraggingBallState,
      targetZone: BallDropZone,
      dropPoint?: { x: number; y: number },
    ) => {
      if (selectedRackNumber === null) return
      const { ballKey, from, index } = ball
      const isSnooker = discipline === 'Snooker'

      if (from === targetZone) return
      captureBallPositions(ballKey, dropPoint)

      if (isSnooker) {
        if (targetZone === 'table') {
          if ((from === 'A' || from === 'B') && index !== undefined) {
            handleRemoveSnookerBall(from, index)
          }
        } else if (from === 'table') {
          setRacks((prev) =>
            prev.map((rack) => {
              if (rack.rackNumber !== selectedRackNumber) return rack
              if (targetZone === 'A') {
                return { ...rack, pottedByA: [...rack.pottedByA, ballKey] }
              }
              return { ...rack, pottedByB: [...rack.pottedByB, ballKey] }
            }),
          )
        } else if (from !== targetZone && index !== undefined) {
          setRacks((prev) =>
            prev.map((rack) => {
              if (rack.rackNumber !== selectedRackNumber) return rack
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
    },
    [captureBallPositions, discipline, handleRemoveSnookerBall, movePoolBallToZone, selectedRackNumber],
  )

  function handleDropOnZone(
    targetZone: BallDropZone,
    dropPoint?: { x: number; y: number },
  ) {
    if (!draggingBall || !activeRack) {
      setDragOverZone(null)
      return
    }
    applyBallDrop(draggingBall, targetZone, dropPoint)
    setDraggingBall(null)
    setDragOverZone(null)
  }

  function handleDragEnd() {
    setDraggingBall(null)
    setDragOverZone(null)
  }

  function handleBallPointerDown(
    event: ReactPointerEvent<HTMLElement>,
    ball: DraggingBallState,
  ) {
    if (event.pointerType === 'mouse') return
    touchSessionRef.current = {
      ball,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      rotation: 0,
      moved: false,
      currentZone: null,
    }
  }

  useEffect(() => {
    function handleWindowPointerMove(event: PointerEvent) {
      const session = touchSessionRef.current
      if (!session) return

      const dx = event.clientX - session.startX
      const dy = event.clientY - session.startY
      if (!session.moved && Math.hypot(dx, dy) > 8) {
        session.moved = true
        setDraggingBall(session.ball)
      }

      if (!session.moved) return
      event.preventDefault()

      const stepX = event.clientX - session.lastX
      session.lastX = event.clientX
      session.rotation += stepX * 3.2

      setTouchGhost({
        ballKey: session.ball.ballKey,
        x: event.clientX,
        y: event.clientY,
        rotation: session.rotation,
      })

      const targetEl = document.elementFromPoint(event.clientX, event.clientY)
      const zoneEl = targetEl?.closest<HTMLElement>('[data-ball-drop-zone]')
      const zoneAttr = zoneEl?.dataset.ballDropZone
      const nextZone: BallDropZone | null =
        zoneAttr === 'table' || zoneAttr === 'A' || zoneAttr === 'B' ? zoneAttr : null

      session.currentZone = nextZone
      setDragOverZone(nextZone)
    }

    function handleWindowPointerUp(event: PointerEvent) {
      const session = touchSessionRef.current
      if (!session) return
      touchSessionRef.current = null

      if (session.moved) {
        suppressNextClickRef.current = true
        window.setTimeout(() => {
          suppressNextClickRef.current = false
        }, 120)
        if (session.currentZone) {
          applyBallDrop(session.ball, session.currentZone, {
            x: event.clientX,
            y: event.clientY,
          })
        }
      }

      setDraggingBall(null)
      setDragOverZone(null)
      setTouchGhost(null)
    }

    window.addEventListener('pointermove', handleWindowPointerMove, { passive: false })
    window.addEventListener('pointerup', handleWindowPointerUp)
    window.addEventListener('pointercancel', handleWindowPointerUp)

    return () => {
      window.removeEventListener('pointermove', handleWindowPointerMove)
      window.removeEventListener('pointerup', handleWindowPointerUp)
      window.removeEventListener('pointercancel', handleWindowPointerUp)
    }
  }, [applyBallDrop])

  function handleTapTableBall(ballKey: string) {
    if (suppressNextClickRef.current || !activeRack) return
    captureBallPositions(ballKey)
    if (discipline === 'Snooker') {
      setRacks((prev) =>
        prev.map((rack) => {
          if (rack.rackNumber !== activeRack.rackNumber) return rack
          if (tapTargetSide === 'A') {
            return { ...rack, pottedByA: [...rack.pottedByA, ballKey] }
          }
          return { ...rack, pottedByB: [...rack.pottedByB, ballKey] }
        }),
      )
      return
    }
    movePoolBallToZone(ballKey, tapTargetSide)
  }

  function handleTapPlayerBall(side: 'A' | 'B', ballKey: string, index: number) {
    if (suppressNextClickRef.current) return
    captureBallPositions(ballKey)
    if (discipline === 'Snooker') {
      handleRemoveSnookerBall(side, index)
    } else {
      movePoolBallToZone(ballKey, 'table')
    }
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
        scheduledAt: normalizeScheduleIso(scheduledAtInput),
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
    scheduledAtInput,
    setScheduledAtInput,
    scoreA,
    scoreB,
    winnerId,
    racks,
    recordedRacks,
    activeRack,
    selectedRackNumber,
    tapTargetSide,
    setTapTargetSide,
    unlockedRackNumbers,
    draggingBall,
    setDraggingBall,
    dragOverZone,
    setDragOverZone,
    touchGhost,
    registerBallNode,
    errorMessage,
    handleSelectRack,
    handleTapTableBall,
    handleTapPlayerBall,
    handleBallPointerDown,
    handleDropOnZone,
    handleDragEnd,
    handleSetRackWinner,
    handleSubmit,
  }
}
