import { ArrowRight, Lock } from 'lucide-react'
import { Link } from 'react-router'
import { GameIcon } from '@/components/game-icon'
import { Input } from '@/components/input'
import { cn } from '@/utils/cn'
import { useGameHub } from './hooks'

export function GameHubPage() {
  const {
    games,
    categories,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    isLoading,
    errorMessage,
  } = useGameHub()

  const activeGames = games.filter((game) => game.hasCustomUi)
  const lockedGames = games.filter((game) => !game.hasCustomUi)

  return (
    <div className="space-y-8">
      {/* Filter & Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={cn(
                'rounded-sm border px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors',
                selectedCategory === category
                  ? 'border-indigo-500 bg-indigo-500 text-white'
                  : 'border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700 hover:text-slate-100',
              )}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="w-full sm:w-64">
          <Input
            placeholder="Cari game atau cabang..."
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
          />
        </div>
      </div>

      {errorMessage ? (
        <div className="rounded-md border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-300">
          Gagal memuat daftar game: {errorMessage}
        </div>
      ) : null}

      {isLoading ? (
        <div className="space-y-6">
          <div className="h-28 animate-pulse rounded-md border border-slate-800 bg-slate-900" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((item) => (
              <div
                key={item}
                className="h-16 animate-pulse rounded-md border border-slate-800 bg-slate-900/60"
              />
            ))}
          </div>
        </div>
      ) : games.length === 0 ? (
        <div className="rounded-md border border-dashed border-slate-800 bg-slate-900/40 p-10 text-center text-sm text-slate-400">
          Tidak ada game atau cabang yang cocok dengan pencarian.
        </div>
      ) : (
        <div className="space-y-8">
          {/* Active / Unlocked Games */}
          {activeGames.length > 0 ? (
            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="h-3.5 w-1 bg-indigo-500" aria-hidden="true" />
                <h2 className="font-display text-sm font-bold uppercase tracking-widest text-slate-300">
                  Tersedia Sekarang
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {activeGames.map((game) => (
                  <Link
                    key={game.id}
                    to={`/games/${game.id}`}
                    className="group flex items-center gap-3 rounded-md border border-slate-800 border-l-2 border-l-indigo-500 bg-slate-900 px-3 py-2.5 transition-colors hover:border-slate-700 hover:border-l-indigo-400 hover:bg-slate-800/70"
                  >
                    <GameIcon name={game.name} iconUrl={game.iconUrl} size="sm" />

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <h3 className="truncate text-sm font-semibold text-white transition-colors group-hover:text-indigo-400">
                          {game.name}
                        </h3>
                        {game.tournamentCount > 0 ? (
                          <span className="rounded-xs bg-indigo-500/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-indigo-300">
                            {game.tournamentCount}
                          </span>
                        ) : null}
                      </div>
                      <p className="truncate text-[11px] text-slate-400">{game.category}</p>
                    </div>

                    <ArrowRight
                      className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-indigo-400"
                      aria-hidden="true"
                    />
                  </Link>
                ))}
              </div>
            </section>
          ) : null}

          {/* Locked / Coming Soon Games */}
          {lockedGames.length > 0 ? (
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="h-3.5 w-1 bg-slate-700" aria-hidden="true" />
                  <h2 className="font-display text-sm font-bold uppercase tracking-widest text-slate-500">
                    Segera Hadir
                  </h2>
                </div>
                <span className="font-mono text-[11px] text-slate-500">
                  {lockedGames.length} cabang
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {lockedGames.map((game) => (
                  <div
                    key={game.id}
                    aria-disabled="true"
                    title={`${game.name} — Segera hadir`}
                    className="flex cursor-not-allowed items-center gap-3 rounded-md border border-slate-800/70 bg-slate-900/40 px-3 py-2.5 opacity-55 select-none"
                  >
                    <GameIcon
                      name={game.name}
                      iconUrl={game.iconUrl}
                      size="sm"
                      className="grayscale opacity-70"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-300">
                        {game.name}
                      </p>
                      <p className="truncate text-[11px] text-slate-500">{game.category}</p>
                    </div>
                    <Lock
                      className="h-3.5 w-3.5 shrink-0 text-slate-500"
                      aria-label="Terkunci"
                    />
                  </div>
                ))}
              </div>
            </section>
          ) : null}
        </div>
      )}
    </div>
  )
}
