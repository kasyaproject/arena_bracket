import { Trophy } from 'lucide-react'
import { Link } from 'react-router'
import { BilliardMatchDetailModal } from '@/components/games/billiard'
import { BracketView } from '@/components/bracket-view'
import { Button } from '@/components/button'
import { ExportActions } from '@/components/export-actions'
import { ParticipantsGrid } from '@/components/participants-grid'
import { StandingsBanner } from '@/components/standings-banner'
import { StatusBadge } from '@/components/status-badge'
import { ThemeToggle } from '@/components/theme-toggle'
import { NotFoundPage } from '@/featured/not-found'
import { getBilliardTournamentMetadata, getGameProfile } from '@/lib/game-profiles'
import { formatTournamentDateRange } from '@/utils/format-date'
import { getPrizeCurrency, getPrizeDistribution, getPrizePool } from '@/utils/prize-pool'
import { useBracketPublic } from './hooks'

export function BracketPublicPage() {
  const {
    tournament,
    participants,
    matches,
    matchGames,
    isLoading,
    errorMessage,
    copiedLink,
    selectedMatch,
    selectedParticipantA,
    selectedParticipantB,
    bracketRef,
    setSelectedMatch,
    handleCopyLink,
  } = useBracketPublic()

  const isBilliard = tournament ? getGameProfile(tournament.game).key === 'billiard' : false
  const prizePool = tournament ? getPrizePool(tournament.metadata) : ''
  const prizeCurrency = tournament ? getPrizeCurrency(tournament.metadata) : 'IDR'
  const prizeDistribution = tournament ? getPrizeDistribution(tournament.metadata) : {}

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-950/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-sm bg-indigo-500 text-white">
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
            <span className="inline-flex shrink-0 items-center gap-1 rounded-xs border border-emerald-500/40 bg-emerald-500/12 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-300 sm:ml-1 sm:px-2">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
              Live
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <ThemeToggle />
            <Link to="/login">
              <Button variant="ghost" size="sm" className="px-2 sm:px-3">
                <span className="sm:hidden">Masuk</span>
                <span className="hidden sm:inline">Masuk Panitia</span>
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-5 px-3 py-5 sm:space-y-6 sm:px-6 sm:py-8">
        {isLoading ? (
          <div className="space-y-4">
            <div className="h-24 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/60" />
            <div className="h-96 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/60" />
          </div>
        ) : errorMessage || !tournament ? (
          <NotFoundPage />
        ) : (
          <>
            <div className="flex flex-wrap items-start justify-between gap-4 rounded-md border border-slate-800 border-l-2 border-l-indigo-500 bg-slate-900 p-4 sm:p-5">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                  <h1 className="font-display text-2xl font-extrabold uppercase tracking-wide text-white sm:text-3xl">
                    {tournament.name}
                  </h1>
                  <StatusBadge status={tournament.status} />
                </div>
                <div className="flex flex-wrap gap-2 text-xs text-slate-400">
                  <span>{tournament.game}</span>
                  <span>•</span>
                  <span>
                    {getGameProfile(tournament.game).key === 'billiard'
                      ? (() => {
                          const meta = getBilliardTournamentMetadata(tournament.metadata)
                          return `${meta.discipline} • Race to ${meta.defaultRaceTo}`
                        })()
                      : tournament.scoreFormat === 'best-of'
                        ? `Best of ${tournament.bestOf ?? 3}`
                        : 'Skor Angka'}
                  </span>
                  <span>•</span>
                  <span>{participants.length} peserta</span>
                  {tournament.startDate || tournament.endDate ? (
                    <>
                      <span>•</span>
                      <span className="font-mono text-slate-300">
                        {formatTournamentDateRange(tournament.startDate, tournament.endDate)}
                      </span>
                    </>
                  ) : null}
                  {prizePool ? (
                    <>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1 font-mono font-semibold text-amber-300">
                        <Trophy className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span>{prizePool}</span>
                      </span>
                    </>
                  ) : null}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {tournament.status !== 'draft' ? (
                  <ExportActions bracketRef={bracketRef} tournamentName={tournament.name} />
                ) : null}
                <Button variant="secondary" size="sm" onClick={handleCopyLink}>
                  {copiedLink ? 'Link Tersalin!' : 'Salin Link'}
                </Button>
              </div>
            </div>

            {tournament.status === 'draft' ? (
              <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 p-10 text-center text-sm text-slate-400">
                Turnamen masih dalam persiapan. Bracket akan muncul otomatis begitu panitia memulai
                turnamen.
              </div>
            ) : (
              <div className="space-y-6">
                <StandingsBanner
                  matches={matches}
                  participants={participants}
                  prizePool={prizePool}
                  prizeCurrency={prizeCurrency}
                  prizeDistribution={prizeDistribution}
                />
                <ParticipantsGrid participants={participants} />

                <BracketView
                  tournament={tournament}
                  participants={participants}
                  matches={matches}
                  matchGames={matchGames}
                  editable={false}
                  onSelectMatch={isBilliard ? setSelectedMatch : undefined}
                  bracketRef={bracketRef}
                />
              </div>
            )}

            {isBilliard ? (
              <BilliardMatchDetailModal
                isOpen={Boolean(selectedMatch)}
                match={selectedMatch}
                participantA={selectedParticipantA}
                participantB={selectedParticipantB}
                tournamentDefaults={getBilliardTournamentMetadata(tournament.metadata)}
                onClose={() => setSelectedMatch(null)}
              />
            ) : null}
          </>
        )}
      </main>
    </div>
  )
}
