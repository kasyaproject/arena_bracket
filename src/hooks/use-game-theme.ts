import { useEffect } from 'react'
import { getGameProfile } from '@/lib/game-profiles'

export function useGameTheme(gameName: string | null | undefined) {
  const profileKey = gameName ? getGameProfile(gameName).key : 'default'

  useEffect(() => {
    if (typeof document === 'undefined') return

    if (profileKey === 'default') {
      delete document.documentElement.dataset.gameTheme
    } else {
      document.documentElement.dataset.gameTheme = profileKey
    }

    return () => {
      delete document.documentElement.dataset.gameTheme
    }
  }, [profileKey])
}
