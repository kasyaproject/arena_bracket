import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import type { Match, MatchGame, Participant } from '@/types'
import { getMatchGamesForMatch, getRoundLabel } from '@/utils/bracket'

export interface TouchSeedGhost {
  name: string
  x: number
  y: number
}

export interface BracketConnector {
  id: string
  path: string
  isDecided: boolean
}

export interface RoundColumn {
  round: number
  label: string
  matches: Match[]
}

export function isByeMatch(match: Match): boolean {
  return (
    match.bracketSection === 'upper' &&
    match.round === 1 &&
    !match.isThirdPlace &&
    Boolean(match.participantAId) !== Boolean(match.participantBId)
  )
}

export function useBracketView(
  participants: Participant[],
  matches: Match[],
  matchGames: MatchGame[],
  onSwapParticipants?: (sourceParticipantId: string, targetParticipantId: string) => void,
) {
  const [draggingParticipantId, setDraggingParticipantId] = useState<string | null>(null)
  const [dragOverParticipantId, setDragOverParticipantId] = useState<string | null>(null)
  const [touchSeedGhost, setTouchSeedGhost] = useState<TouchSeedGhost | null>(null)
  const [connectors, setConnectors] = useState<BracketConnector[]>([])
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 })

  const roundsContainerRef = useRef<HTMLDivElement | null>(null)
  const matchElementMapRef = useRef<Map<string, HTMLDivElement>>(new Map())
  const touchSeedRef = useRef<{
    sourceId: string
    name: string
    startX: number
    startY: number
    moved: boolean
    targetId: string | null
  } | null>(null)

  const participantMap = useMemo(
    () => new Map(participants.map((participant) => [participant.id, participant])),
    [participants],
  )

  const { isDoubleElim, upperRounds, lowerRounds, grandFinalMatch, thirdPlaceMatch, connectedMatches } =
    useMemo(() => {
      const grandFinal = matches.find((m) => m.bracketSection === 'grand-final') ?? null
      const lowerAll = matches.filter((m) => m.bracketSection === 'lower')
      const upperAll = matches.filter(
        (m) => m.bracketSection === 'upper' && !m.isThirdPlace,
      )
      const thirdPlace =
        matches.find((m) => m.bracketSection === 'third-place' || m.isThirdPlace) ?? null

      const doubleElim = Boolean(grandFinal || lowerAll.length > 0)

      const maxUpperRound = upperAll.reduce((acc, m) => Math.max(acc, m.round), 0)
      const upperCols: RoundColumn[] = []
      for (let round = 1; round <= maxUpperRound; round += 1) {
        upperCols.push({
          round,
          label: getRoundLabel(round, maxUpperRound, doubleElim ? 'upper' : 'single'),
          matches: upperAll
            .filter((m) => m.round === round)
            .sort((a, b) => a.position - b.position),
        })
      }

      const maxLowerRound = lowerAll.reduce((acc, m) => Math.max(acc, m.round), 0)
      const lowerCols: RoundColumn[] = []
      for (let round = 1; round <= maxLowerRound; round += 1) {
        lowerCols.push({
          round,
          label: getRoundLabel(round, maxLowerRound, 'lower'),
          matches: lowerAll
            .filter((m) => m.round === round)
            .sort((a, b) => a.position - b.position),
        })
      }

      const allConnected = [...upperAll, ...lowerAll]
      if (grandFinal) {
        allConnected.push(grandFinal)
      }

      return {
        isDoubleElim: doubleElim,
        upperRounds: upperCols,
        lowerRounds: lowerCols,
        grandFinalMatch: grandFinal,
        thirdPlaceMatch: thirdPlace,
        connectedMatches: allConnected,
      }
    }, [matches])

  const registerMatchElement = useCallback((matchId: string, node: HTMLDivElement | null) => {
    if (node) {
      matchElementMapRef.current.set(matchId, node)
    } else {
      matchElementMapRef.current.delete(matchId)
    }
  }, [])

  const recomputeConnectors = useCallback(() => {
    const container = roundsContainerRef.current
    if (!container) return

    const containerRect = container.getBoundingClientRect()
    const nextConnectors: BracketConnector[] = []

    for (const match of connectedMatches) {
      if (!match.nextMatchId || isByeMatch(match)) continue
      const fromEl = matchElementMapRef.current.get(match.id)
      const toEl = matchElementMapRef.current.get(match.nextMatchId)
      if (!fromEl || !toEl) continue

      const fromRowsEl = fromEl.querySelector('[data-match-rows="true"]') ?? fromEl
      const targetSlot = match.nextMatchSlot ?? (match.position % 2 === 1 ? 'A' : 'B')
      const toSlotEl = toEl.querySelector(`[data-slot="${targetSlot}"]`) ?? toEl

      const fromRect = fromRowsEl.getBoundingClientRect()
      const toRect = toSlotEl.getBoundingClientRect()

      const x1 = fromRect.right - containerRect.left
      const y1 = fromRect.top + fromRect.height / 2 - containerRect.top
      const x2 = toRect.left - containerRect.left
      const y2 = toRect.top + toRect.height / 2 - containerRect.top
      const midX = x2 - Math.min(28, (x2 - x1) / 2)

      nextConnectors.push({
        id: `${match.id}->${match.nextMatchId}`,
        path: `M ${x1} ${y1} H ${midX} V ${y2} H ${x2}`,
        isDecided: Boolean(match.winnerId),
      })
    }

    setCanvasSize({
      width: container.scrollWidth,
      height: container.scrollHeight,
    })
    setConnectors(nextConnectors)
  }, [connectedMatches])

  useLayoutEffect(() => {
    recomputeConnectors()
    const container = roundsContainerRef.current
    if (!container || typeof ResizeObserver === 'undefined') return

    const observer = new ResizeObserver(() => {
      recomputeConnectors()
    })
    observer.observe(container)
    for (const el of matchElementMapRef.current.values()) {
      observer.observe(el)
    }

    return () => observer.disconnect()
  }, [recomputeConnectors, matchGames, participants])

  function getGames(matchId: string) {
    return getMatchGamesForMatch(matchGames, matchId)
  }

  function handleDragStart(participantId: string) {
    setDraggingParticipantId(participantId)
  }

  function handleDragOver(participantId: string) {
    if (draggingParticipantId && draggingParticipantId !== participantId) {
      setDragOverParticipantId(participantId)
    }
  }

  function handleDragLeave() {
    setDragOverParticipantId(null)
  }

  function handleDrop(targetParticipantId: string) {
    if (draggingParticipantId && draggingParticipantId !== targetParticipantId) {
      onSwapParticipants?.(draggingParticipantId, targetParticipantId)
    }
    setDraggingParticipantId(null)
    setDragOverParticipantId(null)
  }

  function handleDragEnd() {
    setDraggingParticipantId(null)
    setDragOverParticipantId(null)
  }

  function handleTouchStartParticipant(
    event: ReactPointerEvent<HTMLElement>,
    participantId: string,
    participantName: string,
  ) {
    if (event.pointerType === 'mouse' || !onSwapParticipants) return
    touchSeedRef.current = {
      sourceId: participantId,
      name: participantName,
      startX: event.clientX,
      startY: event.clientY,
      moved: false,
      targetId: null,
    }
  }

  useEffect(() => {
    function handleWindowPointerMove(event: PointerEvent) {
      const session = touchSeedRef.current
      if (!session) return

      const dx = event.clientX - session.startX
      const dy = event.clientY - session.startY
      if (!session.moved && Math.hypot(dx, dy) > 8) {
        session.moved = true
        setDraggingParticipantId(session.sourceId)
      }

      if (!session.moved) return
      event.preventDefault()

      setTouchSeedGhost({
        name: session.name,
        x: event.clientX,
        y: event.clientY,
      })

      const targetEl = document.elementFromPoint(event.clientX, event.clientY)
      const rowEl = targetEl?.closest<HTMLElement>('[data-seed-participant-id]')
      const targetId = rowEl?.dataset.seedParticipantId ?? null
      const validTarget = targetId && targetId !== session.sourceId ? targetId : null

      session.targetId = validTarget
      setDragOverParticipantId(validTarget)
    }

    function handleWindowPointerUp() {
      const session = touchSeedRef.current
      if (!session) return
      touchSeedRef.current = null

      if (session.moved && session.targetId && session.targetId !== session.sourceId) {
        onSwapParticipants?.(session.sourceId, session.targetId)
      }

      setDraggingParticipantId(null)
      setDragOverParticipantId(null)
      setTouchSeedGhost(null)
    }

    window.addEventListener('pointermove', handleWindowPointerMove, { passive: false })
    window.addEventListener('pointerup', handleWindowPointerUp)
    window.addEventListener('pointercancel', handleWindowPointerUp)

    return () => {
      window.removeEventListener('pointermove', handleWindowPointerMove)
      window.removeEventListener('pointerup', handleWindowPointerUp)
      window.removeEventListener('pointercancel', handleWindowPointerUp)
    }
  }, [onSwapParticipants])

  return {
    participantMap,
    isDoubleElim,
    upperRounds,
    lowerRounds,
    grandFinalMatch,
    thirdPlaceMatch,
    getGames,
    roundsContainerRef,
    registerMatchElement,
    connectors,
    canvasSize,
    draggingParticipantId,
    dragOverParticipantId,
    touchSeedGhost,
    handleDragStart,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleDragEnd,
    handleTouchStartParticipant,
  }
}
