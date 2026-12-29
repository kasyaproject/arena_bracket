import { DatePicker } from '@/components/date-picker'
import { Select } from '@/components/select'
import {
  BILLIARD_DISCIPLINES,
  BILLIARD_RACE_TO_OPTIONS,
  getBilliardTournamentMetadata,
  getGameProfile,
} from '@/lib/game-profiles'
import type { BilliardDiscipline } from '@/lib/game-profiles'
import type {
  BestOfValue,
  RoundBestOfConfig,
  ScoreFormat,
  TournamentFormat,
  TournamentTier,
} from '@/types'
import { TOURNAMENT_TIERS, getTournamentTier } from '@/utils/tier'
import type { DraftSettingsProps } from './types'

const DEFAULT_BEST_OF_OPTIONS = [
  { value: '1', label: 'Best of 1 (menang 1 game)' },
  { value: '3', label: 'Best of 3 (menang 2 game)' },
  { value: '5', label: 'Best of 5 (menang 3 game)' },
  { value: '7', label: 'Best of 7 (menang 4 game)' },
]

const OVERRIDE_BEST_OF_OPTIONS = [
  { value: '', label: 'Ikuti default' },
  { value: '1', label: 'Best of 1' },
  { value: '3', label: 'Best of 3' },
  { value: '5', label: 'Best of 5' },
  { value: '7', label: 'Best of 7' },
]

export function DraftSettings({ tournament, isBusy, onUpdateSettings }: DraftSettingsProps) {
  const isDoubleElim = tournament.format === 'double-elimination'
  const gameProfile = getGameProfile(tournament.game)
  const isBilliard = gameProfile.key === 'billiard'
  const billiardMeta = getBilliardTournamentMetadata(tournament.metadata)
  const currentTier = getTournamentTier(tournament.metadata)

  function updateTier(nextTier: TournamentTier) {
    void onUpdateSettings({
      format: tournament.format,
      scoreFormat: tournament.scoreFormat,
      bestOf: tournament.bestOf,
      roundBestOf: tournament.roundBestOf,
      hasThirdPlaceMatch: tournament.hasThirdPlaceMatch,
      metadata: {
        ...tournament.metadata,
        tier: nextTier,
      },
    })
  }

  function updateRoundBestOf(key: keyof RoundBestOfConfig, value: BestOfValue | null) {
    void onUpdateSettings({
      format: tournament.format,
      scoreFormat: tournament.scoreFormat,
      bestOf: tournament.bestOf ?? 3,
      roundBestOf: {
        ...tournament.roundBestOf,
        [key]: value,
      },
      hasThirdPlaceMatch: tournament.hasThirdPlaceMatch,
    })
  }

  function updateBilliardMetadata(patch: {
    discipline?: BilliardDiscipline
    defaultRaceTo?: number
  }) {
    void onUpdateSettings({
      format: tournament.format,
      scoreFormat: 'score',
      bestOf: null,
      roundBestOf: {},
      hasThirdPlaceMatch: tournament.hasThirdPlaceMatch,
      metadata: {
        ...tournament.metadata,
        ...billiardMeta,
        ...patch,
      },
    })
  }

  return (
    <div className="space-y-4 rounded-md border border-slate-800 bg-slate-900 p-4 sm:p-5">
      <div>
        <h2 className="font-display text-base font-bold uppercase tracking-wider text-white">
          {isBilliard ? 'Pengaturan Turnamen Billiard' : 'Pengaturan Skor & Bracket'}
        </h2>
        <p className="mt-0.5 text-xs text-slate-400">
          Bisa diubah selama turnamen masih berstatus Draft.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5 sm:items-end">
        <Select
          label="Tier Turnamen"
          disabled={isBusy}
          value={currentTier}
          onChange={(event) => updateTier(event.target.value as TournamentTier)}
          options={TOURNAMENT_TIERS}
        />

        <Select
          label="Format Bracket"
          disabled={isBusy}
          value={tournament.format}
          onChange={(event) => {
            const nextFormat = event.target.value as TournamentFormat
            void onUpdateSettings({
              format: nextFormat,
              scoreFormat: tournament.scoreFormat,
              bestOf: tournament.bestOf,
              roundBestOf: tournament.roundBestOf,
              hasThirdPlaceMatch:
                nextFormat === 'single-elimination' ? tournament.hasThirdPlaceMatch : false,
            })
          }}
          options={[
            { value: 'single-elimination', label: 'Single Elimination' },
            { value: 'double-elimination', label: 'Double Elimination (Upper / Lower)' },
          ]}
        />

        {isBilliard ? (
          <>
            <Select
              label="Disiplin Billiard"
              disabled={isBusy}
              value={billiardMeta.discipline}
              onChange={(event) =>
                updateBilliardMetadata({
                  discipline: event.target.value as BilliardDiscipline,
                })
              }
              options={BILLIARD_DISCIPLINES.map((item) => ({ value: item, label: item }))}
            />
            <Select
              label="Default Race to (Rack)"
              disabled={isBusy}
              value={String(billiardMeta.defaultRaceTo)}
              onChange={(event) =>
                updateBilliardMetadata({ defaultRaceTo: Number(event.target.value) })
              }
              options={BILLIARD_RACE_TO_OPTIONS.map((value) => ({
                value: String(value),
                label: `Race to ${value}`,
              }))}
            />
          </>
        ) : (
          <>
            <Select
              label="Jenis Skor"
              disabled={isBusy}
              value={tournament.scoreFormat}
              onChange={(event) => {
                const nextScoreFormat = event.target.value as ScoreFormat
                void onUpdateSettings({
                  format: tournament.format,
                  scoreFormat: nextScoreFormat,
                  bestOf: nextScoreFormat === 'best-of' ? (tournament.bestOf ?? 3) : null,
                  roundBestOf: nextScoreFormat === 'best-of' ? tournament.roundBestOf : {},
                  hasThirdPlaceMatch: tournament.hasThirdPlaceMatch,
                })
              }}
              options={[
                { value: 'score', label: 'Skor Angka Langsung (Futsal, dll.)' },
                { value: 'best-of', label: 'Pemenang per Game / Best-of (ML, dll.)' },
              ]}
            />

            {tournament.scoreFormat === 'best-of' ? (
              <Select
                label="Default Best-of (Ronde Awal)"
                disabled={isBusy}
                value={String(tournament.bestOf ?? 3)}
                onChange={(event) => {
                  void onUpdateSettings({
                    format: tournament.format,
                    scoreFormat: 'best-of',
                    bestOf: Number(event.target.value) as BestOfValue,
                    roundBestOf: tournament.roundBestOf,
                    hasThirdPlaceMatch: tournament.hasThirdPlaceMatch,
                  })
                }}
                options={DEFAULT_BEST_OF_OPTIONS}
              />
            ) : (
              <div className="hidden lg:block" />
            )}
          </>
        )}

        {!isDoubleElim ? (
          <label className="flex h-10 cursor-pointer items-center gap-2.5 rounded-lg border border-slate-700 bg-slate-950/60 px-3">
            <input
              type="checkbox"
              disabled={isBusy}
              checked={tournament.hasThirdPlaceMatch}
              onChange={(event) => {
                void onUpdateSettings({
                  format: tournament.format,
                  scoreFormat: tournament.scoreFormat,
                  bestOf: tournament.bestOf,
                  roundBestOf: tournament.roundBestOf,
                  hasThirdPlaceMatch: event.target.checked,
                })
              }}
              className="h-4 w-4 rounded border-slate-600 bg-slate-900 text-indigo-500 focus:ring-indigo-500"
            />
            <span className="text-sm text-slate-200">Perebutan Juara 3</span>
          </label>
        ) : (
          <div className="flex h-10 items-center rounded-lg border border-slate-800 bg-slate-950/40 px-3 text-xs text-slate-400">
            Juara 3 otomatis dari Lower Final
          </div>
        )}
      </div>

      <div className="grid gap-4 border-t border-slate-800/80 pt-4 sm:grid-cols-2">
        <DatePicker
          label="Tanggal Mulai"
          disabled={isBusy}
          value={tournament.startDate ?? ''}
          onChange={(nextDate) =>
            void onUpdateSettings({
              format: tournament.format,
              scoreFormat: tournament.scoreFormat,
              bestOf: tournament.bestOf,
              roundBestOf: tournament.roundBestOf,
              hasThirdPlaceMatch: tournament.hasThirdPlaceMatch,
              startDate: nextDate || null,
              endDate: tournament.endDate,
            })
          }
        />
        <DatePicker
          label="Tanggal Berakhir"
          disabled={isBusy}
          minDate={tournament.startDate ?? undefined}
          value={tournament.endDate ?? ''}
          onChange={(nextDate) =>
            void onUpdateSettings({
              format: tournament.format,
              scoreFormat: tournament.scoreFormat,
              bestOf: tournament.bestOf,
              roundBestOf: tournament.roundBestOf,
              hasThirdPlaceMatch: tournament.hasThirdPlaceMatch,
              startDate: tournament.startDate,
              endDate: nextDate || null,
            })
          }
        />
      </div>

      {!isBilliard && tournament.scoreFormat === 'best-of' ? (
        <div className="grid gap-3 border-t border-slate-800/80 pt-4 sm:grid-cols-3">
          <Select
            label={isDoubleElim ? 'Best-of Upper & Lower Final' : 'Best-of Semifinal'}
            disabled={isBusy}
            value={tournament.roundBestOf.semifinal ? String(tournament.roundBestOf.semifinal) : ''}
            onChange={(event) =>
              updateRoundBestOf(
                'semifinal',
                event.target.value ? (Number(event.target.value) as BestOfValue) : null,
              )
            }
            options={OVERRIDE_BEST_OF_OPTIONS}
          />
          <Select
            label={isDoubleElim ? 'Best-of Grand Final' : 'Best-of Final'}
            disabled={isBusy}
            value={tournament.roundBestOf.final ? String(tournament.roundBestOf.final) : ''}
            onChange={(event) =>
              updateRoundBestOf(
                'final',
                event.target.value ? (Number(event.target.value) as BestOfValue) : null,
              )
            }
            options={OVERRIDE_BEST_OF_OPTIONS}
          />
          {!isDoubleElim && tournament.hasThirdPlaceMatch ? (
            <Select
              label="Best-of Juara 3"
              disabled={isBusy}
              value={
                tournament.roundBestOf.thirdPlace ? String(tournament.roundBestOf.thirdPlace) : ''
              }
              onChange={(event) =>
                updateRoundBestOf(
                  'thirdPlace',
                  event.target.value ? (Number(event.target.value) as BestOfValue) : null,
                )
              }
              options={OVERRIDE_BEST_OF_OPTIONS}
            />
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
