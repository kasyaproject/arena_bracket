import { useMemo, useState } from 'react'
import type { Match, Participant } from '@/types'
import { getFullPlacements } from '@/utils/bracket'

export function useStandingsBanner(matches: Match[], participants: Participant[]) {
  const [isExpanded, setIsExpanded] = useState(false)

  const participantMap = useMemo(
    () => new Map(participants.map((p) => [p.id, p])),
    [participants],
  )

  const placements = useMemo(
    () => getFullPlacements(matches, participants.length),
    [matches, participants.length],
  )

  const topPlacements = useMemo(
    () => placements.filter((entry) => entry.rankStart <= 4),
    [placements],
  )

  const extraPlacements = useMemo(
    () => placements.filter((entry) => entry.rankStart > 4),
    [placements],
  )

  const visiblePlacements = isExpanded ? placements : topPlacements

  return {
    participantMap,
    placements,
    topPlacements,
    visiblePlacements,
    extraPlacements,
    isExpanded,
    toggleExpanded: () => setIsExpanded((prev) => !prev),
  }
}
