import { useEffect, useMemo, useRef, useState } from 'react'
import { useIsMutating, useQuery } from '@tanstack/react-query'
import { useLocation, useNavigate, useParams } from 'react-router'
import { useAuth } from '@/hooks/use-auth'
import { fetchGames } from '@/lib/api/games'
import { getGameProfile } from '@/lib/game-profiles'
import type { Game } from '@/types'

const EMPTY_GAMES: Game[] = []

export function useAppLayout() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const { gameId } = useParams<{ gameId?: string }>()
  const headerRef = useRef<HTMLElement | null>(null)
  const avatarMenuRef = useRef<HTMLDivElement | null>(null)
  const closeGameMenuTimerRef = useRef<number | null>(null)

  const isMutatingCount = useIsMutating({
    predicate: (mutation) => mutation.options.meta?.silent !== true,
  })
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [createDefaultGameId, setCreateDefaultGameId] = useState<string | undefined>(undefined)
  const [isGameMenuOpen, setIsGameMenuOpen] = useState(false)
  const [isAvatarMenuOpen, setIsAvatarMenuOpen] = useState(false)
  const [hoveredCategory, setHoveredCategory] = useState('Semua')

  const gamesQuery = useQuery({
    queryKey: ['games'],
    queryFn: fetchGames,
  })

  const games = gamesQuery.data ?? EMPTY_GAMES

  const activeGame = useMemo(
    () => (gameId ? (games.find((g) => g.id === gameId) ?? null) : null),
    [games, gameId],
  )

  const categories = useMemo(() => {
    const unique = Array.from(new Set(games.map((g) => g.category)))
    return ['Semua', ...unique]
  }, [games])

  const filteredGames = useMemo(() => {
    const list =
      hoveredCategory === 'Semua'
        ? games
        : games.filter((g) => g.category === hoveredCategory)

    return [...list].sort((a, b) => {
      const aCustom = getGameProfile(a.name).key !== 'default'
      const bCustom = getGameProfile(b.name).key !== 'default'
      if (aCustom !== bCustom) return aCustom ? -1 : 1
      return a.name.localeCompare(b.name)
    })
  }, [games, hoveredCategory])

  useEffect(() => {
    if (!isGameMenuOpen && !isAvatarMenuOpen) return

    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node
      if (headerRef.current && !headerRef.current.contains(target)) {
        setIsGameMenuOpen(false)
      }
      if (avatarMenuRef.current && !avatarMenuRef.current.contains(target)) {
        setIsAvatarMenuOpen(false)
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsGameMenuOpen(false)
        setIsAvatarMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isGameMenuOpen, isAvatarMenuOpen])

  const userDisplayName =
    (user?.user_metadata?.full_name as string | undefined) ||
    (user?.user_metadata?.name as string | undefined) ||
    user?.email?.split('@')[0] ||
    'Panitia'

  const userAvatarUrl =
    (user?.user_metadata?.avatar_url as string | undefined) ||
    (user?.user_metadata?.picture as string | undefined) ||
    null

  const userInitial = userDisplayName.slice(0, 1).toUpperCase()

  function openCreateModal(targetGameId?: string) {
    if (!user) {
      navigate('/login')
      return
    }
    setCreateDefaultGameId(targetGameId ?? gameId)
    setIsCreateModalOpen(true)
  }

  function closeCreateModal() {
    setIsCreateModalOpen(false)
  }

  function handleSelectGame(targetGameId: string | null) {
    setIsGameMenuOpen(false)
    if (targetGameId) {
      navigate(`/games/${targetGameId}`)
    } else {
      navigate('/')
    }
  }

  async function handleSignOut() {
    setIsSigningOut(true)
    try {
      await signOut()
      setIsAvatarMenuOpen(false)
      navigate('/', { replace: true })
    } finally {
      setIsSigningOut(false)
    }
  }

  function clearCloseTimer() {
    if (closeGameMenuTimerRef.current !== null) {
      window.clearTimeout(closeGameMenuTimerRef.current)
      closeGameMenuTimerRef.current = null
    }
  }

  function openGameMenu() {
    clearCloseTimer()
    setIsAvatarMenuOpen(false)
    setIsGameMenuOpen(true)
  }

  function closeGameMenu() {
    clearCloseTimer()
    setIsGameMenuOpen(false)
  }

  function scheduleCloseGameMenu() {
    clearCloseTimer()
    closeGameMenuTimerRef.current = window.setTimeout(() => {
      setIsGameMenuOpen(false)
      closeGameMenuTimerRef.current = null
    }, 120)
  }

  return {
    user,
    isMyTournamentsActive: location.pathname === '/my-tournaments',
    userDisplayName,
    userAvatarUrl,
    userInitial,
    games,
    categories,
    hoveredCategory,
    setHoveredCategory,
    filteredGames,
    activeGame,
    headerRef,
    avatarMenuRef,
    isGameMenuOpen,
    openGameMenu,
    closeGameMenu,
    scheduleCloseGameMenu,
    toggleGameMenu: () => {
      clearCloseTimer()
      setIsAvatarMenuOpen(false)
      setIsGameMenuOpen((prev) => !prev)
    },
    isAvatarMenuOpen,
    toggleAvatarMenu: () => {
      setIsGameMenuOpen(false)
      setIsAvatarMenuOpen((prev) => !prev)
    },
    handleSelectGame,
    isGlobalLoading: isMutatingCount > 0 || isSigningOut,
    isSigningOut,
    isCreateModalOpen,
    createDefaultGameId,
    openCreateModal,
    closeCreateModal,
    handleSignOut,
  }
}
