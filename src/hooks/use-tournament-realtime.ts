import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'

export function useTournamentRealtime(
  tournamentId: string | undefined,
  queryKeysToInvalidate: ReadonlyArray<readonly unknown[]>,
) {
  const queryClient = useQueryClient()
  const keysSignature = JSON.stringify(queryKeysToInvalidate)

  useEffect(() => {
    if (!tournamentId) return

    const keys = JSON.parse(keysSignature) as unknown[][]
    const invalidate = () => {
      for (const queryKey of keys) {
        void queryClient.invalidateQueries({ queryKey })
      }
    }

    const channel = supabase
      .channel(`tournament-realtime-${tournamentId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'tournaments',
          filter: `id=eq.${tournamentId}`,
        },
        invalidate,
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'participants',
          filter: `tournament_id=eq.${tournamentId}`,
        },
        invalidate,
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'matches',
          filter: `tournament_id=eq.${tournamentId}`,
        },
        invalidate,
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'match_games',
          filter: `tournament_id=eq.${tournamentId}`,
        },
        invalidate,
      )
      .subscribe()

    return () => {
      void supabase.removeChannel(channel)
    }
  }, [tournamentId, keysSignature, queryClient])
}
