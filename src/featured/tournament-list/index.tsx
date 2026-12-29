import { Link, useOutletContext } from 'react-router'
import { BILLIARD_TYPE_ASSETS } from '@/assets/billiard'
import type { AppLayoutOutletContext } from '@/components/app-layout/types'
import { Button } from '@/components/button'
import { GameIcon } from '@/components/game-icon'
import { Select } from '@/components/select'
import {
  BILLIARD_DISCIPLINES,
  getBilliardTournamentMetadata,
  getGameProfile,
} from '@/lib/game-profiles'
import type { Tournament, TournamentFormat, TournamentTier } from '@/types'
import { cn } from '@/utils/cn'
import { TOURNAMENT_TIERS, getTierBadgeClass, getTournamentTier } from '@/utils/tier'
import { useTournamentList } from './hooks'
import type { TournamentSectionKey } from './types'

const SECTION_META: Array<{
  key: TournamentSectionKey
  title: string
  dotClass: string
  emptyText: string
}> = [
  {
    key: 'ongoing',
    title: 'Ongoing',
    dotClass: 'bg-amber-400',
    emptyText: 'Tidak ada turnamen yang sedang berlangsung.',
  },
  {
    key: 'upcoming',
    title: 'Upcoming',
    dotClass: 'bg-sky-400',
    emptyText: 'Tidak ada turnamen yang akan datang (Draft).',
  },
  {
    key: 'completed',
    title: 'Completed',
    dotClass: 'bg-emerald-400',
    emptyText: 'Belum ada turnamen yang selesai.',
  },
]

function formatCreatedDate(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '-'
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

function formatScoreRule(tournament: Tournament): string {
  if (getGameProfile(tournament.game).key === 'billiard') {
    const meta = getBilliardTournamentMetadata(tournament.metadata)
    return `${meta.discipline} • Race to ${meta.defaultRaceTo}`
  }
  return tournament.scoreFormat === 'best-of'
    ? `Best of ${tournament.bestOf ?? 3}`
    : 'Skor Angka'
}

export function TournamentListPage() {
  const { openCreateModal } = useOutletContext<AppLayoutOutletContext>()
  const {
    game,
    groupedTournaments,
    expandedSections,
    toggleSection,
    isFilterOpen,
    toggleFilterOpen,
    selectedTier,
    setSelectedTier,
    selectedFormat,
    setSelectedFormat,
    selectedDiscipline,
    setSelectedDiscipline,
    activeFilterCount,
    resetFilters,
    isLoading,
    errorMessage,
    deletingId,
    handleDelete,
  } = useTournamentList()

  const isBilliardGame = game ? getGameProfile(game.name).key === 'billiard' : false

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {game ? <GameIcon name={game.name} iconUrl={game.iconUrl} size="md" /> : null}
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-bold tracking-tight text-white">
                {game ? `Turnamen ${game.name}` : 'Daftar Turnamen'}
              </h1>
              {game ? (
                <span className="rounded-md bg-slate-800 px-2.5 py-0.5 text-xs font-medium text-slate-300">
                  {game.category}
                </span>
              ) : null}
            </div>
            <p className="mt-1 text-sm text-slate-400">
              Kelola bracket turnamen dan bagikan link live ke penonton.
            </p>
          </div>
        </div>

        <Button onClick={() => openCreateModal(game?.id)}>
          + Buat Turnamen {game ? game.name : 'Baru'}
        </Button>
      </div>

      {errorMessage ? (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-300">
          Gagal memuat turnamen: {errorMessage}
        </div>
      ) : null}

      {isLoading ? (
        <div className="h-64 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/60" />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70">
          {/* Top Liquipedia-style Tournaments Banner */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-indigo-950/60 px-5 py-3.5">
            <h2 className="text-base font-bold tracking-tight text-white">Tournaments</h2>

            <div className="flex items-center gap-2">
              {activeFilterCount > 0 ? (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-xs text-slate-300 hover:text-white"
                >
                  Reset
                </button>
              ) : null}
              <button
                type="button"
                onClick={toggleFilterOpen}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors',
                  isFilterOpen || activeFilterCount > 0
                    ? 'border-indigo-400/60 bg-indigo-500/25 text-white'
                    : 'border-slate-700/80 bg-slate-900/70 text-slate-200 hover:bg-slate-800',
                )}
              >
                <span>
                  Filter{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
                </span>
                <span aria-hidden="true">{isFilterOpen ? '▴' : '▾'}</span>
              </button>
            </div>
          </div>

          {/* Collapsible Filter Bar */}
          {isFilterOpen ? (
            <div className="grid gap-3 border-b border-slate-800 bg-slate-950/60 px-5 py-4 sm:grid-cols-3">
              <Select
                label="Tier"
                value={selectedTier}
                onChange={(event) =>
                  setSelectedTier(event.target.value as TournamentTier | 'all')
                }
                options={[
                  { value: 'all', label: 'Semua Tier' },
                  ...TOURNAMENT_TIERS,
                ]}
              />
              <Select
                label="Format Bracket"
                value={selectedFormat}
                onChange={(event) =>
                  setSelectedFormat(event.target.value as TournamentFormat | 'all')
                }
                options={[
                  { value: 'all', label: 'Semua Format' },
                  { value: 'single-elimination', label: 'Single Elimination' },
                  { value: 'double-elimination', label: 'Double Elimination' },
                ]}
              />
              {isBilliardGame ? (
                <Select
                  label="Disiplin Billiard"
                  value={selectedDiscipline}
                  onChange={(event) => setSelectedDiscipline(event.target.value)}
                  options={[
                    { value: 'all', label: 'Semua Disiplin' },
                    ...BILLIARD_DISCIPLINES.map((item) => ({ value: item, label: item })),
                  ]}
                />
              ) : null}
            </div>
          ) : null}

          {/* Accordion Sections: Ongoing, Upcoming, Completed */}
          <div className="divide-y divide-slate-800/90 p-3 space-y-2.5">
            {SECTION_META.map((section) => {
              const items = groupedTournaments[section.key]
              const isOpen = expandedSections[section.key]

              return (
                <div
                  key={section.key}
                  className="overflow-hidden rounded-xl border border-slate-800/90 bg-slate-950/40"
                >
                  <button
                    type="button"
                    onClick={() => toggleSection(section.key)}
                    className="flex w-full items-center justify-between bg-slate-900/90 px-4 py-3 text-left transition-colors hover:bg-slate-800/80"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className={cn('h-2 w-2 rounded-full', section.dotClass)} />
                      <span className="text-sm font-bold text-white">{section.title}</span>
                      <span className="rounded-full bg-slate-800 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-300">
                        {items.length}
                      </span>
                    </div>
                    <span className="text-xs text-slate-400" aria-hidden="true">
                      {isOpen ? '▴' : '▾'}
                    </span>
                  </button>

                  {isOpen ? (
                    items.length === 0 ? (
                      <div className="border-t border-slate-800/80 px-4 py-4 text-xs text-slate-500">
                        {section.emptyText}
                      </div>
                    ) : (
                      <div className="divide-y divide-slate-800/70 border-t border-slate-800/80">
                        {items.map((tournament) => {
                          const isBilliard = getGameProfile(tournament.game).key === 'billiard'
                          const billiardDiscipline = isBilliard
                            ? getBilliardTournamentMetadata(tournament.metadata).discipline
                            : null
                          const tier = getTournamentTier(tournament.metadata)

                          return (
                            <div
                              key={tournament.id}
                              className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-slate-800/35"
                            >
                              <div className="flex min-w-0 flex-1 items-center gap-3">
                                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-slate-700/80 bg-slate-800/70 p-0.5 pr-2 text-[11px] font-semibold text-slate-300">
                                  <span
                                    className={cn(
                                      'flex h-5 w-5 items-center justify-center rounded font-mono text-[11px] font-bold',
                                      getTierBadgeClass(tier),
                                    )}
                                  >
                                    {tier}
                                  </span>
                                  <span>Tier</span>
                                </span>

                                {billiardDiscipline ? (
                                  <img
                                    src={BILLIARD_TYPE_ASSETS[billiardDiscipline]}
                                    alt={billiardDiscipline}
                                    className="h-6 w-6 shrink-0 rounded-md"
                                  />
                                ) : null}

                                <div className="min-w-0">
                                  <Link
                                    to={`/tournaments/${tournament.id}`}
                                    className="block truncate text-sm font-semibold text-sky-300 hover:text-sky-200"
                                  >
                                    {tournament.name}
                                  </Link>
                                  <p className="truncate text-xs text-slate-400">
                                    {formatScoreRule(tournament)}
                                    {tournament.format === 'single-elimination' &&
                                    tournament.hasThirdPlaceMatch
                                      ? ' • Juara 3'
                                      : ''}
                                  </p>
                                </div>
                              </div>

                              <div className="flex shrink-0 items-center gap-2">
                                <span className="rounded-md bg-slate-800/80 px-2.5 py-1 font-mono text-[11px] text-slate-300">
                                  {formatCreatedDate(tournament.createdAt)}
                                </span>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  isLoading={deletingId === tournament.id}
                                  onClick={() => handleDelete(tournament)}
                                  className="text-rose-400 hover:bg-rose-500/10 hover:text-rose-300"
                                >
                                  Hapus
                                </Button>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    )
                  ) : null}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
