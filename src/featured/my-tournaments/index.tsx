import { Trophy } from 'lucide-react'
import { Link, useOutletContext } from 'react-router'
import { BILLIARD_TYPE_ASSETS } from '@/assets/billiard'
import type { AppLayoutOutletContext } from '@/components/app-layout/types'
import { Button } from '@/components/button'
import { StatusBadge } from '@/components/status-badge'
import { VisibilityBadge } from '@/components/visibility-badge'
import { getBilliardTournamentMetadata, getGameProfile } from '@/lib/game-profiles'
import type { Tournament } from '@/types'
import { cn } from '@/utils/cn'
import { formatTournamentDateRange } from '@/utils/format-date'
import { getPrizePool } from '@/utils/prize-pool'
import { getTierBadgeClass, getTournamentTier } from '@/utils/tier'
import { useMyTournaments } from './hooks'

function formatRule(tournament: Tournament): string {
  if (getGameProfile(tournament.game).key === 'billiard') {
    const meta = getBilliardTournamentMetadata(tournament.metadata)
    return `${tournament.game} • ${meta.discipline} • Race to ${meta.defaultRaceTo}`
  }
  return `${tournament.game} • ${
    tournament.scoreFormat === 'best-of' ? `Best of ${tournament.bestOf ?? 3}` : 'Skor Angka'
  }`
}

export function MyTournamentsPage() {
  const { openCreateModal } = useOutletContext<AppLayoutOutletContext>()
  const {
    activeTab,
    setActiveTab,
    ownedTournaments,
    sharedTournaments,
    isLoading,
    errorMessage,
    deletingId,
    leavingId,
    handleDelete,
    handleLeaveEditor,
  } = useMyTournaments()

  const displayedList = activeTab === 'owned' ? ownedTournaments : sharedTournaments

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 border-b border-slate-800 pb-4 sm:flex-row sm:items-center sm:justify-between sm:pb-5">
        <div>
          <h1 className="font-display text-2xl font-extrabold uppercase tracking-wide text-white sm:text-3xl">
            Turnamen Saya
          </h1>
          <p className="mt-0.5 text-xs text-slate-400 sm:text-sm">
            Kelola turnamen publik, privat, dan turnamen kolaborasi yang dibagikan ke Anda.
          </p>
        </div>

        <Button onClick={() => openCreateModal()} className="w-full sm:w-auto">
          + Buat Turnamen Baru
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('owned')}
          className={cn(
            'inline-flex items-center gap-2 rounded-sm border px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors',
            activeTab === 'owned'
              ? 'border-indigo-500 bg-indigo-500 text-white'
              : 'border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700 hover:text-slate-100',
          )}
        >
          <span>Dibuat oleh Saya</span>
          <span className="rounded-xs bg-black/20 px-1.5 py-0.5 font-mono text-[10px]">
            {ownedTournaments.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('shared')}
          className={cn(
            'inline-flex items-center gap-2 rounded-sm border px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors',
            activeTab === 'shared'
              ? 'border-indigo-500 bg-indigo-500 text-white'
              : 'border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700 hover:text-slate-100',
          )}
        >
          <span>Akses Editor</span>
          <span className="rounded-xs bg-black/20 px-1.5 py-0.5 font-mono text-[10px]">
            {sharedTournaments.length}
          </span>
        </button>
      </div>

      {errorMessage ? (
        <div className="rounded-md border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-300">
          Gagal memuat turnamen: {errorMessage}
        </div>
      ) : null}

      {isLoading ? (
        <div className="h-56 animate-pulse rounded-md border border-slate-800 bg-slate-900" />
      ) : displayedList.length === 0 ? (
        <div className="rounded-md border border-dashed border-slate-800 bg-slate-900/40 p-10 text-center text-sm text-slate-400">
          {activeTab === 'owned'
            ? 'Anda belum membuat turnamen. Klik "+ Buat Turnamen Baru" untuk memulai.'
            : 'Belum ada turnamen kolaborasi. Buka Link Akses Edit dari panitia lain untuk bergabung sebagai editor.'}
        </div>
      ) : (
        <div className="overflow-hidden rounded-md border border-slate-800 bg-slate-900">
          <div className="divide-y divide-slate-800/80">
            {displayedList.map((tournament) => {
              const isBilliard = getGameProfile(tournament.game).key === 'billiard'
              const billiardDiscipline = isBilliard
                ? getBilliardTournamentMetadata(tournament.metadata).discipline
                : null
              const tier = getTournamentTier(tournament.metadata)
              const prizePool = getPrizePool(tournament.metadata)
              const isPrivate = tournament.visibility === 'private'

              return (
                <div
                  key={tournament.id}
                  className="flex items-end justify-between gap-2.5 px-3 py-2.5 transition-colors hover:bg-slate-800/40 sm:items-center sm:gap-3 sm:px-4 sm:py-3"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
                    <span className="inline-flex shrink-0 items-center rounded-sm border border-slate-700/80 bg-slate-950 p-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 sm:gap-1.5 sm:pr-2">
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
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Link
                          to={`/tournaments/${tournament.id}`}
                          className="truncate text-sm font-semibold text-slate-100 hover:text-indigo-400"
                        >
                          {tournament.name}
                        </Link>
                        <StatusBadge status={tournament.status} />
                        <VisibilityBadge visibility={isPrivate ? 'private' : 'public'} />
                        {activeTab === 'shared' ? (
                          <span className="inline-flex items-center rounded-xs border border-sky-500/40 bg-sky-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-sky-300">
                            Editor
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-0.5 flex flex-wrap items-center gap-1.5 truncate text-xs text-slate-400">
                        <span className="truncate">{formatRule(tournament)}</span>
                        {prizePool ? (
                          <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-amber-300">
                            <span>•</span>
                            <Trophy className="h-3 w-3 shrink-0" aria-hidden="true" />
                            <span>{prizePool}</span>
                          </span>
                        ) : null}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col items-end justify-end gap-1 sm:flex-row sm:items-center sm:gap-2">
                    {activeTab === 'owned' ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        isLoading={deletingId === tournament.id}
                        onClick={() => handleDelete(tournament)}
                        className="h-6 px-1.5 text-[11px] text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 sm:order-2 sm:h-8 sm:px-3 sm:text-xs"
                      >
                        Hapus
                      </Button>
                    ) : (
                      <Button
                        variant="ghost"
                        size="sm"
                        isLoading={leavingId === tournament.id}
                        onClick={() => handleLeaveEditor(tournament)}
                        className="h-6 px-1.5 text-[11px] text-slate-400 hover:bg-slate-800 hover:text-rose-300 sm:order-2 sm:h-8 sm:px-3 sm:text-xs"
                      >
                        Keluar
                      </Button>
                    )}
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
        </div>
      )}
    </div>
  )
}
