import { Link } from 'react-router'
import { BracketView } from '@/components/bracket-view'
import { Button } from '@/components/button'
import { ExportActions } from '@/components/export-actions'
import { ParticipantsGrid } from '@/components/participants-grid'
import { ScoreInput } from '@/components/score-input'
import { StandingsBanner } from '@/components/standings-banner'
import { StatusBadge } from '@/components/status-badge'
import { getBilliardTournamentMetadata, getGameProfile } from '@/lib/game-profiles'
import { DraftSettings } from './components/draft-settings'
import { ParticipantLogoModal } from './components/participant-logo-modal'
import { ParticipantManager } from './components/participant-manager'
import { useTournamentDetail } from './hooks'

export function TournamentDetailPage() {
  const {
    tournament,
    participants,
    matches,
    previewMatches,
    matchGames,
    isLoading,
    isBusy,
    errorMessage,
    actionError,
    copiedShareLink,
    selectedMatch,
    selectedParticipantA,
    selectedParticipantB,
    selectedMatchGames,
    editingLogoParticipant,
    bracketRef,
    setSelectedMatch,
    setEditingLogoParticipant,
    handleUpdateSettings,
    handleAddParticipants,
    handleRemoveParticipant,
    handleUpdateParticipantLogo,
    handleShuffleParticipants,
    handleSwapParticipants,
    handleStartTournament,
    handleResetBracket,
    handleSaveScore,
    handleCopyShareLink,
  } = useTournamentDetail()

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-24 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/60" />
        <div className="h-96 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/60" />
      </div>
    )
  }

  if (errorMessage || !tournament) {
    return (
      <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-6 text-sm text-rose-300">
        <p>{errorMessage ?? 'Turnamen tidak ditemukan.'}</p>
        <Link to="/" className="mt-4 inline-block text-indigo-300 underline">
          Kembali ke daftar turnamen
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-md border border-slate-800 border-l-2 border-l-indigo-500 bg-slate-900 p-4 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between sm:p-5">
        <div className="space-y-1.5">
          <Link
            to={tournament.gameId ? `/games/${tournament.gameId}` : '/'}
            className="font-mono text-[11px] text-slate-400 hover:text-indigo-400"
          >
            ← Daftar Turnamen {tournament.game}
          </Link>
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
              {tournament.format === 'double-elimination'
                ? 'Double Elimination (Upper / Lower)'
                : 'Single Elimination'}
            </span>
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
            {tournament.format === 'single-elimination' && tournament.hasThirdPlaceMatch ? (
              <>
                <span>•</span>
                <span>Perebutan Juara 3</span>
              </>
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={handleCopyShareLink}>
            {copiedShareLink ? 'Link Tersalin!' : 'Salin Link Penonton'}
          </Button>
          <Link to={`/b/${tournament.slug}`} target="_blank" rel="noreferrer">
            <Button variant="ghost" size="sm">
              Buka View Penonton ↗
            </Button>
          </Link>
          {tournament.status !== 'draft' ? (
            <>
              <ExportActions bracketRef={bracketRef} tournamentName={tournament.name} />
              <Button
                variant="danger"
                size="sm"
                disabled={isBusy}
                onClick={handleResetBracket}
              >
                Reset Bracket
              </Button>
            </>
          ) : null}
        </div>
      </div>

      {actionError ? (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
          {actionError}
        </div>
      ) : null}

      {tournament.status === 'draft' ? (
        <div className="space-y-6">
          <DraftSettings
            tournament={tournament}
            isBusy={isBusy}
            onUpdateSettings={handleUpdateSettings}
          />
          <ParticipantManager
            participants={participants}
            maxParticipants={tournament.maxParticipants}
            isBusy={isBusy}
            onAddParticipants={handleAddParticipants}
            onRemoveParticipant={handleRemoveParticipant}
            onEditParticipantLogo={setEditingLogoParticipant}
          />
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-white">Preview Bracket</h2>
                <p className="text-xs text-slate-400">
                  Drag &amp; drop tim di ronde pertama untuk menukar posisi seeding, atau klik Acak
                  Seeding.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={participants.length < 2 || isBusy}
                  onClick={handleShuffleParticipants}
                >
                  Acak Seeding
                </Button>
                <span className="rounded-full border border-indigo-500/40 bg-indigo-500/15 px-2.5 py-1 text-xs font-medium text-indigo-300">
                  Preview
                </span>
              </div>
            </div>
            <BracketView
              tournament={tournament}
              participants={participants}
              matches={previewMatches}
              matchGames={[]}
              editable={false}
              onSwapParticipants={handleSwapParticipants}
            />
          </div>
          <div className="flex flex-col gap-3 rounded-md border border-slate-800 border-l-2 border-l-indigo-500 bg-slate-900 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div>
              <p className="text-sm font-medium text-white">Siap memulai turnamen?</p>
              <p className="text-xs text-slate-400">
                {participants.length < 2
                  ? 'Tambahkan minimal 2 peserta untuk memulai turnamen.'
                  : 'Bracket akan dikunci dan skor pertandingan sudah bisa mulai diinput.'}
              </p>
            </div>
            <Button
              size="lg"
              disabled={participants.length < 2}
              isLoading={isBusy}
              onClick={handleStartTournament}
              className="w-full sm:w-auto"
            >
              Mulai Turnamen & Buat Bracket
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <StandingsBanner matches={matches} participants={participants} />
          <ParticipantsGrid participants={participants} />

          <div className="space-y-3">
            <p className="text-xs text-slate-400">
              Klik kartu pertandingan yang sudah memiliki kedua peserta untuk mengisi atau mengubah
              skor.
            </p>
            <BracketView
              tournament={tournament}
              participants={participants}
              matches={matches}
              matchGames={matchGames}
              editable
              onSelectMatch={setSelectedMatch}
              bracketRef={bracketRef}
            />
          </div>
        </div>
      )}

      <ParticipantLogoModal
        participant={editingLogoParticipant}
        isSaving={isBusy}
        onClose={() => setEditingLogoParticipant(null)}
        onSaveLogo={handleUpdateParticipantLogo}
      />

      <ScoreInput
        isOpen={Boolean(selectedMatch)}
        match={selectedMatch}
        participantA={selectedParticipantA}
        participantB={selectedParticipantB}
        existingGames={selectedMatchGames}
        gameName={tournament.game}
        tournamentMetadata={tournament.metadata}
        scoreFormat={tournament.scoreFormat}
        bestOf={tournament.bestOf}
        isSaving={isBusy}
        onClose={() => setSelectedMatch(null)}
        onSubmit={handleSaveScore}
      />
    </div>
  )
}
