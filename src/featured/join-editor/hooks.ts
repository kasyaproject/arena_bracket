import { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router'
import { joinTournamentAsEditor } from '@/lib/api/tournaments'

export function useJoinEditor() {
  const { token } = useParams<{ token: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    if (!token) return

    let cancelled = false

    joinTournamentAsEditor(token)
      .then(async (tournamentId) => {
        if (cancelled) return
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: ['tournaments', 'editable'] }),
          queryClient.invalidateQueries({ queryKey: ['tournament', 'detail', tournamentId] }),
          queryClient.invalidateQueries({ queryKey: ['tournament', 'is-editor', tournamentId] }),
        ])
        navigate(`/tournaments/${tournamentId}`, { replace: true })
      })
      .catch((error) => {
        if (cancelled) return
        setErrorMessage(
          error instanceof Error
            ? error.message
            : 'Link akses edit tidak valid atau sudah direset.',
        )
      })

    return () => {
      cancelled = true
    }
  }, [navigate, queryClient, token])

  return {
    errorMessage: !token ? 'Token undangan editor tidak ditemukan.' : errorMessage,
  }
}
