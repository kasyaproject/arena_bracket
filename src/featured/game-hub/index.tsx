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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={cn(
                'rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors',
                selectedCategory === category
                  ? 'border-indigo-400/70 bg-indigo-500/20 text-indigo-200'
                  : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:border-slate-700 hover:text-slate-200',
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
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-300">
          Gagal memuat daftar game: {errorMessage}
        </div>
      ) : null}

      {isLoading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((item) => (
            <div
              key={item}
              className="flex flex-col items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900/50 p-5"
            >
              <div className="h-20 w-20 animate-pulse rounded-[24px] bg-slate-800" />
              <div className="h-4 w-20 animate-pulse rounded bg-slate-800" />
            </div>
          ))}
        </div>
      ) : games.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 p-10 text-center text-sm text-slate-400">
          Tidak ada game atau cabang yang cocok dengan pencarian.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {games.map((game) => {
            const isLocked = !game.hasCustomUi

            if (isLocked) {
              return (
                <div
                  key={game.id}
                  aria-disabled="true"
                  title={`${game.name} — Segera hadir`}
                  className="relative flex cursor-not-allowed flex-col items-center rounded-2xl border border-slate-800/60 bg-slate-900/40 px-3 py-5 text-center opacity-60 select-none"
                >
                  <span
                    className="absolute right-2.5 top-2.5 flex h-6 w-6 items-center justify-center rounded-full border border-slate-700/80 bg-slate-950/90 text-slate-400"
                    aria-label="Terkunci"
                  >
                    <svg
                      className="h-3.5 w-3.5"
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
                  </span>

                  <GameIcon
                    name={game.name}
                    iconUrl={game.iconUrl}
                    size="lg"
                    className="grayscale opacity-75"
                  />

                  <h2 className="mt-3 line-clamp-1 text-sm font-semibold text-slate-400">
                    {game.name}
                  </h2>

                  <div className="mt-1 flex items-center justify-center">
                    <span className="text-[11px] text-slate-500">Segera hadir</span>
                  </div>
                </div>
              )
            }

            return (
              <Link
                key={game.id}
                to={`/games/${game.id}`}
                className="group relative flex flex-col items-center rounded-2xl border border-slate-800/80 bg-slate-900/60 px-3 py-5 text-center transition-all hover:-translate-y-1 hover:border-indigo-400/60 hover:bg-slate-900 hover:shadow-lg hover:shadow-indigo-500/10"
              >
                {game.tournamentCount > 0 ? (
                  <span className="absolute right-2.5 top-2.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-indigo-500 px-1.5 text-[10px] font-bold text-white shadow">
                    {game.tournamentCount}
                  </span>
                ) : null}

                <GameIcon
                  name={game.name}
                  iconUrl={game.iconUrl}
                  size="lg"
                  className="transition-transform duration-200 group-hover:scale-105"
                />

                <h2 className="mt-3 line-clamp-1 text-sm font-semibold text-white transition-colors group-hover:text-indigo-300">
                  {game.name}
                </h2>

                <div className="mt-1 flex items-center justify-center">
                  <span className="text-[11px] text-slate-400">{game.category}</span>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
