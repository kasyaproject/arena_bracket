import { useState } from 'react'
import type { FormEvent } from 'react'
import { Button } from '@/components/button'
import { DatePicker } from '@/components/date-picker'
import { Input } from '@/components/input'
import { Modal } from '@/components/modal'
import { Select } from '@/components/select'
import {
  BILLIARD_RACE_TO_OPTIONS,
  getBilliardMatchMetadata,
  getBilliardTournamentMetadata,
  getGameProfile,
} from '@/lib/game-profiles'
import type { BestOfValue, Match, MatchGame, Participant, ScoreFormat } from '@/types'
import { cn } from '@/utils/cn'
import { normalizeScheduleIso } from '@/utils/format-date'
import { BilliardScoreForm } from '@/components/games/billiard'
import { useScoreInput } from './hooks'
import type { ScoreInputProps, ScoreInputSubmitPayload } from './types'

function MatchScheduleOnlyForm({
  match,
  participantA,
  participantB,
  isBilliard,
  tournamentMetadata,
  isSaving,
  onClose,
  onSubmit,
}: {
  match: Match
  participantA: Participant | null
  participantB: Participant | null
  isBilliard: boolean
  tournamentMetadata?: Record<string, unknown>
  isSaving: boolean
  onClose: () => void
  onSubmit: (payload: ScoreInputSubmitPayload) => Promise<void>
}) {
  const billiardDefaults = getBilliardTournamentMetadata(tournamentMetadata)
  const billiardMeta = getBilliardMatchMetadata(match.metadata, billiardDefaults)

  const [scheduledAtInput, setScheduledAtInput] = useState(match.scheduledAt ?? '')
  const [tableNumber, setTableNumber] = useState(() => billiardMeta.tableNumber)
  const [raceTo, setRaceTo] = useState<number>(() => billiardMeta.raceTo)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    await onSubmit({
      scoreA: match.scoreA,
      scoreB: match.scoreB,
      winnerId: match.winnerId,
      scheduledAt: normalizeScheduleIso(scheduledAtInput),
      metadata: isBilliard
        ? {
            ...match.metadata,
            ...billiardMeta,
            raceTo,
            tableNumber: tableNumber.trim(),
          }
        : match.metadata,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex items-center justify-between gap-2 rounded-md border border-slate-800 bg-slate-950/60 px-3.5 py-2.5 text-sm">
        <span className={cn('truncate font-medium', !participantA && 'italic text-slate-500')}>
          {participantA ? participantA.name : 'TBD'}
        </span>
        <span className="shrink-0 font-mono text-xs text-slate-500">VS</span>
        <span
          className={cn(
            'truncate text-right font-medium',
            !participantB && 'italic text-slate-500',
          )}
        >
          {participantB ? participantB.name : 'TBD'}
        </span>
      </div>

      <DatePicker
        showTime
        label="Tanggal & Jam Pertandingan (WIB)"
        value={scheduledAtInput}
        onChange={setScheduledAtInput}
      />

      {isBilliard ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            label="Nomor Meja (Opsional)"
            placeholder="Meja 1 / TV Table"
            value={tableNumber}
            onChange={(event) => setTableNumber(event.target.value)}
          />
          <Select
            label="Race to (Rack)"
            value={String(raceTo)}
            onChange={(event) => setRaceTo(Number(event.target.value))}
            options={BILLIARD_RACE_TO_OPTIONS.map((value) => ({
              value: String(value),
              label: `Race to ${value}`,
            }))}
          />
        </div>
      ) : null}

      <p className="text-xs text-slate-400">
        {isBilliard
          ? 'Pengaturan Race to, nomor meja, dan jadwal akan langsung diterapkan ke pertandingan ini.'
          : 'Skor baru bisa diinput setelah kedua peserta di pertandingan ini sudah terisi.'}
      </p>

      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        <Button
          variant="secondary"
          onClick={onClose}
          disabled={isSaving}
          className="w-full sm:w-auto"
        >
          Batal
        </Button>
        <Button type="submit" isLoading={isSaving} className="w-full sm:w-auto">
          {isBilliard ? 'Simpan Pengaturan' : 'Simpan Jadwal'}
        </Button>
      </div>
    </form>
  )
}

interface ScoreInputFormProps {
  match: Match
  participantA: Participant
  participantB: Participant
  existingGames: MatchGame[]
  scoreFormat: ScoreFormat
  bestOf: BestOfValue | null
  isSaving: boolean
  onClose: () => void
  onSubmit: (payload: ScoreInputSubmitPayload) => Promise<void>
}

function ScoreInputForm({
  match,
  participantA,
  participantB,
  existingGames,
  scoreFormat,
  bestOf,
  isSaving,
  onClose,
  onSubmit,
}: ScoreInputFormProps) {
  const {
    matchBestOf,
    scheduledAtInput,
    setScheduledAtInput,
    scoreA,
    setScoreA,
    scoreB,
    setScoreB,
    games,
    seriesSummary,
    errorMessage,
    handleChangeMatchBestOf,
    handleSelectGameWinner,
    handleSubmit,
  } = useScoreInput({
    match,
    existingGames,
    scoreFormat,
    bestOf,
    onSubmit,
  })

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <DatePicker
        showTime
        label="Tanggal & Jam Pertandingan (WIB)"
        value={scheduledAtInput}
        onChange={setScheduledAtInput}
      />

      {scoreFormat === 'score' ? (
        <div className="grid grid-cols-2 gap-4">
          <Input
            label={participantA.name}
            type="number"
            min={0}
            inputMode="numeric"
            value={scoreA}
            onChange={(event) => setScoreA(event.target.value)}
            placeholder="0"
          />
          <Input
            label={participantB.name}
            type="number"
            min={0}
            inputMode="numeric"
            value={scoreB}
            onChange={(event) => setScoreB(event.target.value)}
            placeholder="0"
          />
        </div>
      ) : (
        <div className="space-y-3">
          <Select
            label="Format Match Ini"
            value={String(matchBestOf)}
            onChange={(event) =>
              handleChangeMatchBestOf(Number(event.target.value) as BestOfValue)
            }
            options={[
              { value: '1', label: 'Best of 1 (menang 1 game)' },
              { value: '3', label: 'Best of 3 (menang 2 game)' },
              { value: '5', label: 'Best of 5 (menang 3 game)' },
              { value: '7', label: 'Best of 7 (menang 4 game)' },
            ]}
          />

          <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-3">
            <span className="max-w-[38%] truncate text-sm font-medium text-slate-200">
              {participantA.name}
            </span>
            <span className="rounded-lg bg-slate-800 px-3 py-1 font-mono text-sm font-bold text-white">
              {seriesSummary.winsA} - {seriesSummary.winsB}
            </span>
            <span className="max-w-[38%] truncate text-right text-sm font-medium text-slate-200">
              {participantB.name}
            </span>
          </div>

          <div className="space-y-2">
            {games.map((game) => {
              const aSelected = game.winnerId === participantA.id
              const bSelected = game.winnerId === participantB.id

              return (
                <div
                  key={game.gameNumber}
                  className="grid grid-cols-[68px_1fr_1fr] items-center gap-2.5"
                >
                  <span className="text-xs font-medium text-slate-400">
                    Game {game.gameNumber}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleSelectGameWinner(game.gameNumber, participantA.id)}
                    className={cn(
                      'truncate rounded-lg border px-3 py-2 text-sm font-medium transition-colors',
                      aSelected
                        ? 'border-emerald-400/70 bg-emerald-500/20 text-emerald-200'
                        : 'border-slate-700 bg-slate-950/70 text-slate-300 hover:border-slate-600 hover:text-white',
                    )}
                  >
                    {aSelected ? `✓ ${participantA.name}` : participantA.name}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectGameWinner(game.gameNumber, participantB.id)}
                    className={cn(
                      'truncate rounded-lg border px-3 py-2 text-sm font-medium transition-colors',
                      bSelected
                        ? 'border-emerald-400/70 bg-emerald-500/20 text-emerald-200'
                        : 'border-slate-700 bg-slate-950/70 text-slate-300 hover:border-slate-600 hover:text-white',
                    )}
                  >
                    {bSelected ? `✓ ${participantB.name}` : participantB.name}
                  </button>
                </div>
              )
            })}
          </div>

          {seriesSummary.seriesWinnerId ? (
            <p className="text-xs text-emerald-300">
              Pemenang match:{' '}
              <span className="font-semibold">
                {seriesSummary.seriesWinnerId === participantA.id
                  ? participantA.name
                  : participantB.name}
              </span>
            </p>
          ) : (
            <p className="text-xs text-slate-400">
              Klik tim yang menang di tiap game (klik lagi untuk membatalkan).
            </p>
          )}
        </div>
      )}

      {errorMessage ? (
        <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
          {errorMessage}
        </div>
      ) : null}

      <div className="flex justify-end gap-2 pt-2">
        <Button variant="secondary" onClick={onClose} disabled={isSaving}>
          Batal
        </Button>
        <Button type="submit" isLoading={isSaving}>
          Simpan Skor
        </Button>
      </div>
    </form>
  )
}

export function ScoreInput({
  isOpen,
  match,
  participantA,
  participantB,
  existingGames,
  gameName = '',
  tournamentMetadata,
  scoreFormat,
  bestOf,
  scheduleOnly = false,
  isSaving,
  onClose,
  onSubmit,
}: ScoreInputProps) {
  if (!isOpen || !match) return null

  const gameProfile = getGameProfile(gameName)
  const isBilliard = gameProfile.key === 'billiard'
  const hasBothPlayers = Boolean(participantA && participantB)
  const isScheduleMode = scheduleOnly || !hasBothPlayers

  return (
    <Modal
      isOpen={isOpen}
      size={!isScheduleMode && isBilliard ? 'xl' : 'md'}
      title={
        isScheduleMode
          ? isBilliard
            ? 'Atur Jadwal & Race'
            : 'Atur Jadwal Pertandingan'
          : isBilliard
            ? 'Skor Rack Billiard'
            : 'Input Skor Pertandingan'
      }
      description={
        isScheduleMode
          ? isBilliard
            ? 'Atur target Race to (rack), nomor meja, dan jadwal pertandingan.'
            : 'Tentukan tanggal & jam pertandingan sebelum turnamen dimulai atau peserta ditentukan.'
          : isBilliard
            ? 'Pilih rack, drag & drop bola masuk, lalu tentukan pemenang rack — skor otomatis terhitung.'
            : scoreFormat === 'best-of'
              ? 'Pilih pemenang di setiap game (jumlah game bisa disesuaikan khusus match ini).'
              : 'Masukkan skor akhir kedua peserta (tidak boleh seri).'
      }
      onClose={onClose}
    >
      {isScheduleMode ? (
        <MatchScheduleOnlyForm
          key={match.id}
          match={match}
          participantA={participantA}
          participantB={participantB}
          isBilliard={isBilliard}
          tournamentMetadata={tournamentMetadata}
          isSaving={isSaving}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      ) : isBilliard ? (
        <BilliardScoreForm
          key={match.id}
          match={match}
          participantA={participantA!}
          participantB={participantB!}
          tournamentDefaults={getBilliardTournamentMetadata(tournamentMetadata)}
          isSaving={isSaving}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      ) : (
        <ScoreInputForm
          key={match.id}
          match={match}
          participantA={participantA!}
          participantB={participantB!}
          existingGames={existingGames}
          scoreFormat={scoreFormat}
          bestOf={bestOf}
          isSaving={isSaving}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      )}
    </Modal>
  )
}
