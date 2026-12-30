import { ArrowLeft, RotateCcw, Trophy } from 'lucide-react'
import { Link } from 'react-router'
import { BracketView } from '@/components/bracket-view'
import { Button } from '@/components/button'
import { ExportActions } from '@/components/export-actions'
import { BilliardMatchDetailModal } from '@/components/games/billiard'
import { Modal } from '@/components/modal'
import { ParticipantsGrid } from '@/components/participants-grid'
import { ScoreInput } from '@/components/score-input'
import { StandingsBanner } from '@/components/standings-banner'
import { StatusBadge } from '@/components/status-badge'
import { VisibilityBadge } from '@/components/visibility-badge'
import { NotFoundPage } from '@/featured/not-found'
import { UnauthorizedPage } from '@/featured/unauthorized'
import { getBilliardTournamentMetadata, getGameProfile } from '@/lib/game-profiles'
import { formatTournamentDateRange } from '@/utils/format-date'
import { getPrizeCurrency, getPrizeDistribution, getPrizePool } from '@/utils/prize-pool'
import { DraftPrizePool } from './components/draft-prize-pool'
import { DraftSettings } from './components/draft-settings'
import { ParticipantLogoModal } from './components/participant-logo-modal'
import { ParticipantManager } from './components/participant-manager'
import { ShareAccessModal } from './components/share-access-modal'
import { useTournamentDetail } from './hooks'

export function TournamentDetailPage() {
  const {
    tournament,
    participants,
    matches,
    previewMatches,
    matchGames,
    editors,
    isOwner,
    isEditor,
    canEdit,
    isLoading,
    isBusy,
    errorMessage,
    actionError,
    copiedShareLink,
    copiedEditLink,
    isShareAccessOpen,
    isResetConfirmOpen,
    isPrizeModalOpen,
    selectedMatch,
    selectedParticipantA,
    selectedParticipantB,
    selectedMatchGames,
    editingLogoParticipant,
    bracketRef,
    setSelectedMatch,
    setEditingLogoParticipant,
    setIsShareAccessOpen,
    setIsResetConfirmOpen,
    setIsPrizeModalOpen,
    handleDraftPrizeChange,
    handleSilentUpdateSettings,
    handleUpdateSettings,
    handleAddParticipants,
    handleRemoveParticipant,
    handleUpdateParticipantLogo,
    handleShuffleParticipants,
    handleSwapParticipants,
    handleStartTournament,
    handleResetBracket,
    handleSaveScore,
    handleSavePreviewMatch,
    handleCopyShareLink,
    handleUpdateVisibility,
    handleCopyEditLink,
    handleRegenerateEditLink,
    handleRemoveEditor,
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
    return <NotFoundPage />
  }

  if (!canEdit && tournament.visibility === 'private') {
    return (
      <UnauthorizedPage
        title="Turnamen Privat"
        description="Turnamen ini bersifat privat dan hanya dapat dikelola oleh pembuat atau editor yang diundang. Untuk menonton, minta link penonton resmi dari panitia."
      />
    )
  }

  const isBilliard = getGameProfile(tournament.game).key === 'billiard'
  const prizePool = getPrizePool(tournament.metadata)
  const prizeCurrency = getPrizeCurrency(tournament.metadata)
  const prizeDistribution = getPrizeDistribution(tournament.metadata)

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-md border border-slate-800 border-l-2 border-l-indigo-500 bg-slate-900 p-4 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between sm:p-5">
        <div className="space-y-1.5">
          <Link
            to={tournament.gameId ? `/games/${tournament.gameId}` : '/'}
            className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-400 hover:text-indigo-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Daftar Turnamen {tournament.game}</span>
          </Link>
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <h1 className="font-display text-2xl font-extrabold uppercase tracking-wide text-white sm:text-3xl">
              {tournament.name}
            </h1>
            <StatusBadge status={tournament.status} />
            {tournament.visibility === 'private' ? (
              <VisibilityBadge visibility="private" />
            ) : null}
            {isEditor && !isOwner ? (
              <span className="inline-flex items-center rounded-xs border border-sky-500/40 bg-sky-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-sky-300">
                Editor
              </span>
            ) : null}
            {!canEdit ? (
              <span className="inline-flex items-center rounded-xs border border-slate-700 bg-slate-800 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-300">
                Lihat Saja
              </span>
            ) : null}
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
            {tournament.startDate || tournament.endDate ? (
              <>
                <span>•</span>
                <span className="font-mono text-slate-300">
                  {formatTournamentDateRange(tournament.startDate, tournament.endDate)}
                </span>
              </>
            ) : null}
            {tournament.format === 'single-elimination' && tournament.hasThirdPlaceMatch ? (
              <>
                <span>•</span>
                <span>Perebutan Juara 3</span>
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
          {isOwner ? (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setIsShareAccessOpen(true)}
            >
              Akses
            </Button>
          ) : null}
          {tournament.status !== 'draft' ? (
            <>
              <ExportActions bracketRef={bracketRef} tournamentName={tournament.name} />
              {canEdit ? (
                <Button
                  variant="danger"
                  size="sm"
                  disabled={isBusy}
                  onClick={() => setIsResetConfirmOpen(true)}
                  aria-label="Reset Bracket"
                  title="Reset Bracket kembali ke Draft"
                  className="w-8 px-0"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                </Button>
              ) : null}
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
        canEdit ? (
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
            <DraftPrizePool
              tournament={tournament}
              previewMatches={previewMatches}
              participantCount={participants.length}
              isBusy={isBusy}
              autoSave
              onDraftChange={handleDraftPrizeChange}
              onUpdateSettings={handleSilentUpdateSettings}
            />
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-white">Preview Bracket</h2>
                  <p className="text-xs text-slate-400">
                    Drag &amp; drop tim di ronde pertama untuk menukar posisi seeding, atau klik
                    kartu pertandingan untuk mengatur Race to, meja &amp; jadwal.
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
                  <span className="rounded-xs border border-indigo-500/40 bg-indigo-500/15 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-indigo-300">
                    Preview
                  </span>
                </div>
              </div>
              <BracketView
                tournament={tournament}
                participants={participants}
                matches={previewMatches}
                matchGames={[]}
                editable
                onSelectMatch={setSelectedMatch}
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
          <div className="rounded-md border border-dashed border-slate-800 bg-slate-900/40 p-10 text-center text-sm text-slate-400">
            Turnamen masih dalam persiapan oleh panitia. Bracket akan tampil otomatis begitu
            turnamen dimulai.
          </div>
        )
      ) : (
        <div className="space-y-6">
          <StandingsBanner
            matches={matches}
            participants={participants}
            prizePool={prizePool}
            prizeCurrency={prizeCurrency}
            prizeDistribution={prizeDistribution}
            actionSlot={
              canEdit ? (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setIsPrizeModalOpen(true)}
                >
                  {prizePool ? 'Edit Prizepool' : 'Atur Prizepool'}
                </Button>
              ) : null
            }
          />
          <ParticipantsGrid participants={participants} />

          <div className="space-y-3">
            {canEdit ? (
              <p className="text-xs text-slate-400">
                Klik kartu pertandingan yang sudah memiliki kedua peserta untuk mengisi atau
                mengubah skor.
              </p>
            ) : null}
            <BracketView
              tournament={tournament}
              participants={participants}
              matches={matches}
              matchGames={matchGames}
              editable={canEdit}
              onSelectMatch={canEdit || isBilliard ? setSelectedMatch : undefined}
              bracketRef={bracketRef}
            />
          </div>
        </div>
      )}

      {canEdit ? (
        <>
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
            scheduleOnly={tournament.status === 'draft'}
            isSaving={isBusy}
            onClose={() => setSelectedMatch(null)}
            onSubmit={
              tournament.status === 'draft' ? handleSavePreviewMatch : handleSaveScore
            }
          />
        </>
      ) : isBilliard ? (
        <BilliardMatchDetailModal
          isOpen={Boolean(selectedMatch)}
          match={selectedMatch}
          participantA={selectedParticipantA}
          participantB={selectedParticipantB}
          tournamentDefaults={getBilliardTournamentMetadata(tournament.metadata)}
          onClose={() => setSelectedMatch(null)}
        />
      ) : null}

      {isOwner ? (
        <ShareAccessModal
          isOpen={isShareAccessOpen}
          tournament={tournament}
          editors={editors}
          copiedShareLink={copiedShareLink}
          copiedEditLink={copiedEditLink}
          isBusy={isBusy}
          onClose={() => setIsShareAccessOpen(false)}
          onUpdateVisibility={handleUpdateVisibility}
          onCopyShareLink={handleCopyShareLink}
          onCopyEditLink={handleCopyEditLink}
          onRegenerateEditLink={handleRegenerateEditLink}
          onRemoveEditor={handleRemoveEditor}
        />
      ) : null}

      {canEdit ? (
        <Modal
          isOpen={isPrizeModalOpen}
          size="lg"
          title="Atur Prizepool"
          description="Atur mata uang, total prizepool, dan rincian hadiah per peringkat."
          onClose={() => setIsPrizeModalOpen(false)}
        >
          <DraftPrizePool
            tournament={tournament}
            previewMatches={matches}
            participantCount={participants.length}
            isBusy={isBusy}
            onUpdateSettings={async (input) => {
              await handleUpdateSettings(input)
              setIsPrizeModalOpen(false)
            }}
          />
        </Modal>
      ) : null}

      {canEdit ? (
        <Modal
          isOpen={isResetConfirmOpen}
          size="md"
          title="Reset Bracket Turnamen?"
          description="Tindakan ini tidak dapat dibatalkan."
          onClose={() => setIsResetConfirmOpen(false)}
        >
          <div className="space-y-4">
            <div className="rounded-md border border-rose-500/40 bg-rose-500/10 p-3.5 text-sm text-rose-200">
              Bracket untuk <span className="font-semibold text-white">{tournament.name}</span>{' '}
              akan dikembalikan ke status <strong>Draft</strong>. Seluruh skor, hasil pertandingan,
              dan catatan rack akan dihapus. <strong>Daftar peserta tetap tersimpan</strong> dan
              tidak ikut terhapus.
            </div>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button
                variant="secondary"
                disabled={isBusy}
                onClick={() => setIsResetConfirmOpen(false)}
                className="w-full sm:w-auto"
              >
                Batal
              </Button>
              <Button
                variant="danger"
                isLoading={isBusy}
                onClick={() => void handleResetBracket()}
                className="w-full sm:w-auto"
              >
                Ya, Reset Bracket
              </Button>
            </div>
          </div>
        </Modal>
      ) : null}
    </div>
  )
}
