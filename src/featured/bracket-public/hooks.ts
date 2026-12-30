import { useMemo, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router'
import { useGameTheme } from '@/hooks/use-game-theme'
import { useTournamentRealtime } from '@/hooks/use-tournament-realtime'
import { fetchTournamentDetailsBySlug } from '@/lib/api/tournaments'
import type { Match, MatchGame, Participant } from '@/types'
import { getStandings } from '@/utils/bracket'
import type { UseBracketPublicReturn } from './types'

const EMPTY_PARTICIPANTS: Participant[] = []
const EMPTY_MATCHES: Match[] = []
const EMPTY_MATCH_GAMES: MatchGame[] = []

export function useBracketPublic(): UseBracketPublicReturn {
  const { slug } = useParams<{ slug: string }>()
  const bracketRef = useRef<HTMLDivElement | null>(null)
  const [copiedLink, setCopiedLink] = useState(false)
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null)

  const queryKey = useMemo(() => ['tournament', 'public', slug] as const, [slug])

  const query = useQuery({
    queryKey,
    queryFn: () => fetchTournamentDetailsBySlug(slug!),
    enabled: Boolean(slug),
  })

  useTournamentRealtime(query.data?.tournament.id, [queryKey])

  const participants = query.data?.participants ?? EMPTY_PARTICIPANTS
  const matches = query.data?.matches ?? EMPTY_MATCHES
  const matchGames = query.data?.matchGames ?? EMPTY_MATCH_GAMES
  const tournament = query.data?.tournament ?? null
  useGameTheme(tournament?.game)

  const standings = useMemo(() => getStandings(matches), [matches])
  const participantMap = useMemo(
    () => new Map(participants.map((p) => [p.id, p])),
    [participants],
  )

  const liveSelectedMatch = selectedMatch
    ? (matches.find((m) => m.id === selectedMatch.id) ?? selectedMatch)
    : null
  const selectedParticipantA = liveSelectedMatch?.participantAId
    ? (participantMap.get(liveSelectedMatch.participantAId) ?? null)
    : null
  const selectedParticipantB = liveSelectedMatch?.participantBId
    ? (participantMap.get(liveSelectedMatch.participantBId) ?? null)
    : null

  async function handleCopyLink() {
    await navigator.clipboard.writeText(window.location.href)
    setCopiedLink(true)
    window.setTimeout(() => setCopiedLink(false), 2000)
  }

  return {
    tournament,
    participants,
    matches,
    matchGames,
    standings,
    isLoading: query.isLoading,
    errorMessage: query.error instanceof Error ? query.error.message : null,
    copiedLink,
    selectedMatch: liveSelectedMatch,
    selectedParticipantA,
    selectedParticipantB,
    bracketRef,
    setSelectedMatch,
    handleCopyLink,
  }
}
