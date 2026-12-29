import { AnimatePresence, motion } from 'motion/react'
import { Link, Outlet } from 'react-router'
import { Button } from '@/components/button'
import { CreateTournamentModal } from '@/components/create-tournament-modal'
import { GameIcon } from '@/components/game-icon'
import { ThemeToggle } from '@/components/theme-toggle'
import { isGameAvailable } from '@/lib/game-profiles'
import { cn } from '@/utils/cn'
import { useAppLayout } from './hooks'
import type { AppLayoutOutletContext } from './types'

export function AppLayout() {
  const {
    user,
    isMyTournamentsActive,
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
    toggleGameMenu,
    isAvatarMenuOpen,
    toggleAvatarMenu,
    handleSelectGame,
    isSigningOut,
    isCreateModalOpen,
    createDefaultGameId,
    openCreateModal,
    closeCreateModal,
    handleSignOut,
  } = useAppLayout()

  const outletContext: AppLayoutOutletContext = { openCreateModal }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header
        ref={headerRef}
        className="sticky top-0 z-40 border-b border-slate-800 bg-slate-950/95 backdrop-blur-md"
      >
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-3 sm:px-6">
          <Link to="/" className="group flex min-w-0 items-center gap-2">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-sm bg-indigo-500 text-white transition-colors group-hover:bg-indigo-400">
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="square"
                strokeLinejoin="miter"
                aria-hidden="true"
              >
                <path d="M4 6h5v5H4" />
                <path d="M4 13h5v5H4" />
                <path d="M9 8.5h5v7H9" />
                <path d="M14 12h6" />
              </svg>
            </span>
            <span className="font-display truncate text-base font-extrabold uppercase tracking-wider text-white sm:text-lg">
              Arena<span className="text-indigo-500">Bracket</span>
            </span>
          </Link>

          <nav className="flex shrink-0 items-center gap-2.5 sm:gap-5">
            {user ? (
              <Link
                to="/my-tournaments"
                className={cn(
                  'text-xs font-semibold uppercase tracking-wider transition-colors',
                  isMyTournamentsActive
                    ? 'text-indigo-400'
                    : 'text-slate-300 hover:text-white',
                )}
              >
                <span className="sm:hidden">Saya</span>
                <span className="hidden sm:inline">Turnamen Saya</span>
              </Link>
            ) : null}

            {/* Navbar-style Game hover trigger */}
            <div
              onMouseEnter={openGameMenu}
              onMouseLeave={scheduleCloseGameMenu}
              className="flex h-14 items-center"
            >
              <button
                type="button"
                onClick={toggleGameMenu}
                aria-expanded={isGameMenuOpen}
                aria-haspopup="menu"
                className={cn(
                  'inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider transition-colors',
                  isGameMenuOpen || activeGame
                    ? 'text-white'
                    : 'text-slate-300 hover:text-white',
                )}
              >
                <span>Game</span>
                <svg
                  className={cn(
                    'h-4 w-4 text-slate-400 transition-transform',
                    isGameMenuOpen && 'rotate-180 text-indigo-300',
                  )}
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            </div>

            {/* Light / Dark mode switch */}
            <ThemeToggle />

            {/* Avatar dropdown or Sign in button */}
            {user ? (
              <div ref={avatarMenuRef} className="relative">
                <button
                  type="button"
                  onClick={toggleAvatarMenu}
                  aria-expanded={isAvatarMenuOpen}
                  aria-haspopup="menu"
                  aria-label="Menu akun"
                  className={cn(
                    'flex h-9 w-9 items-center justify-center overflow-hidden rounded-full ring-2 transition-all',
                    isAvatarMenuOpen
                      ? 'ring-indigo-400'
                      : 'ring-slate-700 hover:ring-slate-500',
                  )}
                >
                  {userAvatarUrl ? (
                    <img
                      src={userAvatarUrl}
                      alt={userDisplayName}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center bg-indigo-500/25 text-sm font-semibold text-indigo-200">
                      {userInitial}
                    </span>
                  )}
                </button>

                {isAvatarMenuOpen ? (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-60 overflow-hidden rounded-md border border-slate-700 bg-slate-900 shadow-2xl"
                  >
                    <div className="border-b border-slate-800 px-3.5 py-2.5">
                      <p className="truncate text-sm font-semibold text-white">
                        {userDisplayName}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-slate-400">{user.email}</p>
                    </div>
                    <div className="p-1">
                      <button
                        type="button"
                        role="menuitem"
                        disabled={isSigningOut}
                        onClick={handleSignOut}
                        className="flex w-full items-center justify-between rounded-sm px-3 py-1.5 text-left text-xs font-semibold uppercase tracking-wider text-rose-400 transition-colors hover:bg-rose-500/10 hover:text-rose-300 disabled:opacity-50"
                      >
                        <span>{isSigningOut ? 'Keluar...' : 'Keluar'}</span>
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
            ) : (
              <Link to="/login">
                <Button size="sm">Masuk</Button>
              </Link>
            )}
          </nav>
        </div>

        {/* Full-width Tokopedia-style Mega Menu */}
        <AnimatePresence>
          {isGameMenuOpen ? (
            <motion.div
              role="menu"
              onMouseEnter={openGameMenu}
              onMouseLeave={scheduleCloseGameMenu}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16, ease: 'easeOut' }}
              className="absolute inset-x-0 top-full border-b border-slate-800 bg-slate-900/98 shadow-2xl backdrop-blur-xl"
            >
              <div className="mx-auto grid max-w-7xl grid-cols-1 md:grid-cols-[220px_1fr]">
                {/* Left Categories Sidebar */}
                <div className="border-b border-slate-800/80 p-3 md:border-b-0 md:border-r">
                  <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Kategori
                  </p>
                  <div className="flex gap-1 overflow-x-auto md:flex-col">
                    {categories.map((category) => {
                      const count =
                        category === 'Semua'
                          ? games.length
                          : games.filter((g) => g.category === category).length
                      const isActive = hoveredCategory === category
                      return (
                        <button
                          key={category}
                          type="button"
                          onMouseEnter={() => setHoveredCategory(category)}
                          onClick={() => setHoveredCategory(category)}
                          className={cn(
                            'flex shrink-0 items-center justify-between gap-2 rounded-md px-3 py-2 text-left text-xs font-semibold uppercase tracking-wider transition-colors',
                            isActive
                              ? 'bg-indigo-500/15 text-indigo-300'
                              : 'text-slate-300 hover:bg-slate-800 hover:text-white',
                          )}
                        >
                          <span>{category}</span>
                          <span className="text-xs text-slate-500">{count}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Right Games Grid */}
                <div className="p-4 sm:p-5">
                  <div className="mb-3 flex items-center justify-between">
                    <p className="text-sm font-semibold text-white">
                      {hoveredCategory === 'Semua' ? 'Semua Game & Cabang' : hoveredCategory}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleSelectGame(null)}
                      className="text-xs font-medium text-indigo-300 hover:text-indigo-200"
                    >
                      Lihat Halaman Pilih Game →
                    </button>
                  </div>

                  <div className="grid max-h-[55dvh] grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-3 lg:grid-cols-4">
                    {filteredGames.map((game) => {
                      const isSelected = activeGame?.id === game.id
                      const isLocked = !isGameAvailable(game.name)
                      return (
                        <button
                          key={game.id}
                          type="button"
                          role="menuitem"
                          disabled={isLocked}
                          title={isLocked ? `${game.name} — Segera hadir` : game.name}
                          onClick={() => handleSelectGame(game.id)}
                          className={cn(
                            'group flex items-center gap-3 rounded-md border p-2.5 text-left transition-colors',
                            isLocked
                              ? 'cursor-not-allowed border-slate-800/60 bg-slate-950/30 text-slate-500 opacity-50'
                              : isSelected
                                ? 'border-indigo-500/60 bg-indigo-500/12 text-white'
                                : 'border-slate-800 bg-slate-950/60 text-slate-200 hover:border-slate-600 hover:bg-slate-800',
                          )}
                        >
                          <GameIcon
                            name={game.name}
                            iconUrl={game.iconUrl}
                            size="sm"
                            className={cn(
                              isLocked
                                ? 'grayscale opacity-75'
                                : 'transition-transform group-hover:scale-105',
                            )}
                          />
                          <div className="min-w-0 flex-1">
                            <p
                              className={cn(
                                'truncate text-sm font-medium',
                                isLocked ? 'text-slate-400' : 'text-white',
                              )}
                            >
                              {game.name}
                            </p>
                            <p className="mt-0.5 truncate text-[11px] text-slate-400">
                              {isLocked ? 'Segera hadir' : game.category}
                            </p>
                          </div>
                          {isLocked ? (
                            <svg
                              className="h-3.5 w-3.5 shrink-0 text-slate-500"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <rect x="5" y="11" width="14" height="10" rx="2" />
                              <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                            </svg>
                          ) : null}
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </header>

      {/* Subtle backdrop dimmer when mega-menu is open */}
      {isGameMenuOpen ? (
        <div
          onMouseEnter={closeGameMenu}
          onClick={closeGameMenu}
          className="fixed inset-0 top-14 z-30 bg-slate-950/70 backdrop-blur-[1px]"
          aria-hidden="true"
        />
      ) : null}

      <main className="mx-auto max-w-7xl px-3 py-5 sm:px-6 sm:py-8">
        <Outlet context={outletContext} />
      </main>

      <CreateTournamentModal
        isOpen={isCreateModalOpen}
        defaultGameId={createDefaultGameId}
        onClose={closeCreateModal}
      />
    </div>
  )
}
