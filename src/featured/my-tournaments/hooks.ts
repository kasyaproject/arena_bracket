import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '@/hooks/use-auth'
import {
  deleteTournament,
  fetchEditableTournaments,
  fetchMyTournaments,
  removeTournamentEditor,
} from '@/lib/api/tournaments'
import type { Tournament } from '@/types'
import type { MyTournamentsTab, UseMyTournamentsReturn } from './types'

const EMPTY_TOURNAMENTS: Tournament[] = []

export function useMyTournaments(): UseMyTournamentsReturn {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [activeTab, setActiveTab] = useState<MyTournamentsTab>('owned')
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [leavingId, setLeavingId] = useState<string | null>(null)

  const ownedQuery = useQuery({
    queryKey: ['tournaments', 'mine', user?.id],
    queryFn: () => fetchMyTournaments(user!.id),
    enabled: Boolean(user?.id),
  })

  const sharedQuery = useQuery({
    queryKey: ['tournaments', 'editable', user?.id],
    queryFn: () => fetchEditableTournaments(user!.id),
    enabled: Boolean(user?.id),
  })

  const deleteMutation = useMutation({
    mutationFn: deleteTournament,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['tournaments', 'mine'] }),
        queryClient.invalidateQueries({ queryKey: ['tournaments', 'public'] }),
      ])
    },
  })

  const leaveMutation = useMutation({
    mutationFn: (tournamentId: string) => removeTournamentEditor(tournamentId, user!.id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['tournaments', 'editable'] })
    },
  })

  async function handleDelete(tournament: Tournament) {
    const confirmed = window.confirm(
      `Hapus turnamen "${tournament.name}"? Semua peserta dan skor akan ikut terhapus.`,
    )
    if (!confirmed) return

    setDeletingId(tournament.id)
    try {
      await deleteMutation.mutateAsync(tournament.id)
    } finally {
      setDeletingId(null)
    }
  }

  async function handleLeaveEditor(tournament: Tournament) {
    const confirmed = window.confirm(
      `Keluar dari akses editor untuk turnamen "${tournament.name}"?`,
    )
    if (!confirmed) return

    setLeavingId(tournament.id)
    try {
      await leaveMutation.mutateAsync(tournament.id)
    } finally {
      setLeavingId(null)
    }
  }

  const error = ownedQuery.error ?? sharedQuery.error

  return {
    activeTab,
    setActiveTab,
    ownedTournaments: ownedQuery.data ?? EMPTY_TOURNAMENTS,
    sharedTournaments: sharedQuery.data ?? EMPTY_TOURNAMENTS,
    isLoading: ownedQuery.isLoading || sharedQuery.isLoading,
    errorMessage: error instanceof Error ? error.message : null,
    deletingId,
    leavingId,
    handleDelete,
    handleLeaveEditor,
  }
}
