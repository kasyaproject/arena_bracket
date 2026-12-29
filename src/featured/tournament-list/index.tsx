import { AnimatePresence, motion } from 'motion/react'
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
import { formatTournamentDateRange } from '@/utils/format-date'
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
    currentUserId,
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
      <div className="flex flex-col gap-3 border-b border-slate-800 pb-4 sm:flex-row sm:items-center sm:justify-between sm:pb-5">
        <div className="flex items-center gap-3">
          {game ? <GameIcon name={game.name} iconUrl={game.iconUrl} size="md" /> : null}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-2xl font-extrabold uppercase tracking-wide text-white sm:text-3xl">
                {game ? `Turnamen ${game.name}` : 'Daftar Turnamen'}
              </h1>
              {game ? (
                <span className="rounded-sm border border-slate-700 bg-slate-800 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-300">
                  {game.category}
                </span>
              ) : null}
            </div>
            <p className="mt-0.5 text-xs text-slate-400 sm:text-sm">
              Kelola bracket turnamen dan bagikan link live ke penonton.
            </p>
          </div>
        </div>

        <Button onClick={() => openCreateModal(game?.id)} className="w-full sm:w-auto">
          + Buat Turnamen {game ? game.name : 'Baru'}
        </Button>
      </div>

      {errorMessage ? (
        <div className="rounded-md border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-300">
          Gagal memuat turnamen: {errorMessage}
        </div>
      ) : null}

      {isLoading ? (
        <div className="h-64 animate-pulse rounded-md border border-slate-800 bg-slate-900" />
      ) : (
        <div className="overflow-hidden rounded-md border border-slate-800 bg-slate-900">
          {/* Top Esports Header Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 border-l-2 border-l-indigo-500 bg-slate-900 px-4 py-3">
            <h2 className="font-display text-base font-bold uppercase tracking-widest text-white">
              Tournaments
            </h2>

            <div className="flex items-center gap-2">
              {activeFilterCount > 0 ? (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-xs font-medium text-slate-400 hover:text-white"
                >
                  Reset
                </button>
              ) : null}
              <button
                type="button"
                onClick={toggleFilterOpen}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1 text-xs font-semibold uppercase tracking-wider transition-colors',
                  isFilterOpen || activeFilterCount > 0
                    ? 'border-indigo-500 bg-indigo-500/15 text-indigo-300'
                    : 'border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-600 hover:text-white',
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
          <AnimatePresence initial={false}>
            {isFilterOpen ? (
              <motion.div
                key="filter-bar"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden border-b border-slate-800 bg-slate-950/60"
              >
                <div className="grid gap-3 px-5 py-4 sm:grid-cols-3">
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
              </motion.div>
            ) : null}
          </AnimatePresence>

          {/* Accordion Sections: Ongoing, Upcoming, Completed */}
          <div className="divide-y divide-slate-800">
            {SECTION_META.map((section) => {
              const items = groupedTournaments[section.key]
              const isOpen = expandedSections[section.key]

              return (
                <div key={section.key} className="bg-slate-950/40">
                  <button
                    type="button"
                    onClick={() => toggleSection(section.key)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between bg-slate-900/90 px-4 py-2.5 text-left transition-colors hover:bg-slate-800/70"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className={cn('h-2 w-2 rounded-xs', section.dotClass)} />
                      <span className="font-display text-sm font-bold uppercase tracking-wider text-white">
                        {section.title}
                      </span>
                      <span className="rounded-sm bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-300">
                        {items.length}
                      </span>
                    </div>
                    <motion.svg
                      animate={{ rotate: isOpen ? 180 : 0 }}
                      transition={{ duration: 0.22, ease: 'easeInOut' }}
                      className="h-4 w-4 text-slate-400"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path
                        fillRule="evenodd"
                        d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                        clipRule="evenodd"
                      />
                    </motion.svg>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen ? (
                      <motion.div
                        key={`section-${section.key}`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden border-t border-slate-800/80"
                      >
                        {items.length === 0 ? (
                          <div className="px-4 py-3.5 text-xs text-slate-500">
                            {section.emptyText}
                          </div>
                        ) : (
                          <div className="divide-y divide-slate-800/70">
                            {items.map((tournament) => {
                              const isBilliard = getGameProfile(tournament.game).key === 'billiard'
                              const billiardDiscipline = isBilliard
                                ? getBilliardTournamentMetadata(tournament.metadata).discipline
                                : null
                              const tier = getTournamentTier(tournament.metadata)

                              return (
                                <div
                                  key={tournament.id}
                                  className="flex items-end justify-between gap-2.5 px-3 py-2.5 transition-colors hover:bg-slate-800/40 sm:items-center sm:gap-3 sm:px-4"
                                >
                                  <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
                                    <span className="inline-flex shrink-0 items-center rounded-sm border border-slate-700/80 bg-slate-900 p-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 sm:gap-1.5 sm:pr-2">
                                      <span
                                        className={cn(
                                          'flex h-5 w-5 items-center justify-center rounded-xs font-mono text-[11px] font-bold',
                                          getTierBadgeClass(tier),
                                        )}
                                      >
                                        {tier}
                                      </span>
                                      <span className="hidden sm:inline">Tier</span>
                                    </span>

                                    {billiardDiscipline ? (
                                      <img
                                        src={BILLIARD_TYPE_ASSETS[billiardDiscipline]}
                                        alt={billiardDiscipline}
                                        className="h-5 w-5 shrink-0 rounded-xs"
                                      />
                                    ) : null}

                                    <div className="min-w-0 flex-1">
                                      <Link
                                        to={`/tournaments/${tournament.id}`}
                                        className="block truncate text-sm font-semibold text-slate-100 hover:text-indigo-400"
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

                                  <div className="flex shrink-0 flex-col items-end justify-end gap-1 sm:flex-row sm:items-center sm:gap-2">
                                    {currentUserId && tournament.ownerId === currentUserId ? (
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        isLoading={deletingId === tournament.id}
                                        onClick={() => handleDelete(tournament)}
                                        className="h-6 px-1.5 text-[11px] text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 sm:order-2 sm:h-8 sm:px-3 sm:text-xs"
                                      >
                                        Hapus
                                      </Button>
                                    ) : null}
                                    <span className="font-mono text-[9px] text-slate-400 sm:order-1 sm:rounded-xs sm:bg-slate-800/80 sm:px-2 sm:py-0.5 sm:text-[11px] sm:text-slate-300">
                                      {formatTournamentDateRange(
                                        tournament.startDate,
                                        tournament.endDate,
                                        tournament.createdAt,
                                      )}
                                    </span>
                                  </div>
                                </div>
                              )
                            })}
                          </div>
                        )}
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
