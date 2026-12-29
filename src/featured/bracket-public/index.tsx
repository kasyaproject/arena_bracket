import { Link } from 'react-router'
import { BilliardMatchDetailModal } from '@/components/games/billiard'
import { BracketView } from '@/components/bracket-view'
import { Button } from '@/components/button'
import { ExportActions } from '@/components/export-actions'
import { ParticipantsGrid } from '@/components/participants-grid'
import { StandingsBanner } from '@/components/standings-banner'
import { StatusBadge } from '@/components/status-badge'
import { ThemeToggle } from '@/components/theme-toggle'
import { getBilliardTournamentMetadata, getGameProfile } from '@/lib/game-profiles'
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

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500 font-bold text-white">
              AB
            </span>
            <span className="text-base font-semibold tracking-tight text-white">
              Arena Bracket
            </span>
            <span className="ml-2 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
              Live
            </span>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link to="/login">
              <Button variant="ghost" size="sm">
                Masuk Panitia
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
        {isLoading ? (
          <div className="space-y-4">
            <div className="h-24 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/60" />
            <div className="h-96 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/60" />
          </div>
        ) : errorMessage || !tournament ? (
          <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-8 text-center text-sm text-rose-300">
            Turnamen tidak ditemukan atau link tidak valid.
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="text-2xl font-bold tracking-tight text-white">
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
                <StandingsBanner matches={matches} participants={participants} />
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
